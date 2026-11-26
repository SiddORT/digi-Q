import { test } from "node:test";
import assert from "node:assert/strict";
import { extractContext } from "./styling-export-context.mjs";

test("preserves styling and state expressions while removing handlers, destinations and text", () => {
  const result = extractContext("page.tsx", `function Page() {return <main><a href={privateUrl} className={busy ? "busy hover:bg-blue-500" : "idle"} aria-expanded={open} onClick={sendPrivateData}>PRIVATE TEXT</a></main>}`);
  const link = result.entries.find(e => e.tag === "a");
  assert.deepEqual(link.ancestors, ["main"]);
  assert.match(link.code, /hover:bg-blue-500/);
  assert.match(link.code, /aria-expanded=\{open\}/);
  assert.doesNotMatch(link.code, /privateUrl|onClick|sendPrivateData|PRIVATE TEXT/);
});

test("retains original multiline source spans for reconciliation", () => {
  const result = extractContext("page.tsx", `const x=<input\n  className="field"\n  onChange={handler}\n  style={{height:40}}\n/>;`);
  const input = result.entries.find(e => e.tag === "input");
  assert.equal(input.line, 1);
  assert.equal(input.endLine, 5);
  assert.match(input.code, /style=\{\{height:40\}\}/);
  assert.doesNotMatch(input.code, /handler/);
});

test("exports cva and utility variants verbatim", () => {
  const r = extractContext("button.tsx", `const buttonVariants=cva("hover:bg-primary focus-visible:ring-2",{variants:{size:{sm:"h-8"}}});`);
  assert.ok(r.entries.some(e => e.kind === "style-definition" && e.code.includes('size:{sm:"h-8"}')));
  assert.ok(r.entries.some(e => e.kind === "class-expression" && e.code.includes("focus-visible:ring-2")));
});

test("extracts source HTML styling without body text or private attributes", () => {
  const text = 'const email=`<table role="presentation"><tr><td style="color:${ink};padding:8px"><a href="${privateUrl}">PRIVATE TEXT</a></td></tr></table>`;';
  const r = extractContext("email.ts", text);
  assert.ok(r.html.some(e => e.code === '<td style="color:${ink};padding:8px">'));
  assert.doesNotMatch(r.html.map(e=>e.code).join(""), /privateUrl|PRIVATE TEXT/);
});

test("keeps embedded ticket CSS exactly, including unevaluated token expression", () => {
  const css = "body{color:var(--ink);${tokens()}}@media print{body{margin:0}}";
  const r = extractContext("ticket.tsx", `const html=\`<head><style>${css}</style></head><body><div class="ticket">PRIVATE TEXT</div></body>\`;`);
  assert.equal(r.embedded[0].code, css);
  assert.ok(r.html.some(e=>e.code==='<div class="ticket">'));
});

test("distinguishes static and dynamic imports", () => {
  const r = extractContext("page.tsx", `import "./x.css"; const lib=()=>import("html2canvas");`);
  assert.deepEqual(r.imports.map(e=>[e.kind,e.specifier]), [["static","./x.css"],["dynamic","html2canvas"]]);
});

test("retains computed styles, initialized CSS properties and small geometry producers", () => {
  const r = extractContext("picker.tsx", `const [style,setStyle]=useState<CSSProperties>({left:0}); const place=()=>{const r=anchor.getBoundingClientRect();setStyle({left:r.left});}; frame.style.cssText="position:fixed";`);
  for(const kind of ["inline-style-initial-state","geometry-producer","computed-style","style-mutation"]) assert.ok(r.entries.some(e=>e.kind===kind),kind);
});

test("does not copy the content model from a nonpresentation declaration", () => {
  const r = extractContext("page.ts", 'const privateRecord={email:"PRIVATE RECORD"}; const ink="#101d42";');
  assert.doesNotMatch(r.entries.map(e=>e.code).join(""), /PRIVATE RECORD/);
  assert.ok(r.entries.some(e=>e.code==='ink="#101d42"'));
});

const excerpts = result => [...result.entries, ...result.html, ...result.embedded].map(e => e.code).join("\n");

test("synthetic email keeps nested template attributes and both source branches without rendering", () => {
  const source = [
    'const privateRecord = { name: "PRIVATE_PATIENT", email: "PRIVATE_EMAIL" };',
    'function personalValue() { throw new Error("MUST_NOT_EXECUTE"); }',
    'const email = `<table role="presentation" width="100%">',
    '${rows.map(row => `<tr><td',
    '  title="PRIVATE_TITLE > still private"',
    '  style="color:${row.active ? `${palette.ink};border:${border({ width: 2, rule: x => x > 0 })}` : palette.muted};padding:8px"',
    '  class="${row.active ? `cell ${compact ? "tight" : "wide"}` : "idle"}"',
    '  onclick="${personalValue()}">${personalValue()}</td></tr>`).join("")}',
    '${ready ? `<a href="${personalValue()}" style="display:inline-block">PRIVATE_LINK_TEXT</a>` : `<span class="pending">PRIVATE_PENDING</span>`}',
    '</table>`;',
  ].join("\n");
  for (const file of ["synthetic/email.ts", "synthetic/email.tsx"]) {
    const result = extractContext(file, source);
    const cell = result.html.find(e => e.code.startsWith("<td"));
    assert.equal(cell.line, 4);
    assert.equal(cell.endLine, 8);
    assert.match(cell.code, /border\(\{ width: 2, rule: x => x > 0 \}\)/);
    assert.match(cell.code, /class="\$\{row.active \? `cell \$\{compact \? "tight" : "wide"\}` : "idle"\}"/);
    assert.ok(result.html.some(e => e.code === '<a style="display:inline-block">'));
    assert.ok(result.html.some(e => e.code === '<span class="pending">'));
    assert.equal(result.html.filter(e => e.code.startsWith("<td")).length, 1);
    assert.doesNotMatch(excerpts(result), /PRIVATE_|MUST_NOT_EXECUTE|personalValue|onclick|href/);
  }
});

test("synthetic print keeps CSS exactly across nested interpolations and relational selectors", () => {
  const css = [
    '@media print { .ticket > section[data-label="a > b"] {',
    '  color:${theme({ choose: value => value > 2, value: `${ink}` })};',
    '  ${compact ? `padding:${spacing({ top: 2 })}px;` : "padding:8px;"}',
    '} }',
  ].join("\n");
  const source = 'const print = `<html><head>\n<style media="print > screen">\n' + css +
    '\n</style></head><body>\n<section title="PRIVATE > TITLE" style="--comparison:a > b;width:${size > 2 ? `${size}mm` : "10mm"}">\nPRIVATE_PRINT_TEXT\n</section></body></html>`;';
  const result = extractContext("synthetic/print.tsx", source);
  assert.equal(result.embedded.length, 1);
  assert.deepEqual(result.embedded[0], {
    line: 2, endLine: 7, kind: "embedded-css", code: `\n${css}\n`,
  });
  const section = result.html.find(e => e.code.startsWith("<section"));
  assert.equal(section.line, 8);
  assert.equal(section.code, '<section style="--comparison:a > b;width:${size > 2 ? `${size}mm` : "10mm"}">');
  assert.doesNotMatch(excerpts(result), /PRIVATE|title=/);
});

test("quoted greater-than characters do not truncate later attributes or admit excluded ones", () => {
  const source = 'const email = `<a title="PRIVATE > <b class=\'PRIVATE_FAKE\'>" href="${privateUrl > fallback ? privateUrl : fallback}" onclick="PRIVATE_HANDLER > x" style=\'color:red;--relation:a > b\' class="button" width=240>PRIVATE TEXT</a>`;';
  const result = extractContext("email.ts", source);
  assert.deepEqual(result.html.map(e => e.code), [
    '<a style=\'color:red;--relation:a > b\' class="button" width=240>', "</a>",
  ]);
  assert.doesNotMatch(excerpts(result), /PRIVATE|privateUrl|fallback|href|onclick/);
});

test("does not scan nested HTML-looking literals inside private attributes", () => {
  const source = [
    'const email = `<a',
    ' href="${makeUrl(`<div class="PRIVATE_DESTINATION">PRIVATE_URL</div>`)}"',
    ' onclick="${makeHandler(`<style>.PRIVATE_HANDLER{color:red}</style>`)}"',
    ' title="${`<span style="color:PRIVATE_TITLE">PRIVATE_LABEL</span>`}"',
    ' style="padding:${amount > 0 ? `${amount}px` : "0"}">PRIVATE_BODY</a>`;',
  ].join("\n");
  const result = extractContext("email.ts", source);
  assert.equal(result.embedded.length, 0);
  assert.deepEqual(result.html.map(e => e.code), [
    '<a style="padding:${amount > 0 ? `${amount}px` : "0"}">', "</a>",
  ]);
  assert.doesNotMatch(excerpts(result), /PRIVATE|makeUrl|makeHandler/);
});

test("uses TypeScript interpolation boundaries for braces, comments, regexes and tagged templates", () => {
  const source = [
    'const print = String.raw`<div',
    ' style="color:${pick({ nested: { value: "}" }, re: /[}>]/, test: v => v > 0 /* } > " */ })};margin:2px"',
    ' class=${enabled ? `card-${size({ value: 1 })}` : "plain"}>PRIVATE</div>`;',
  ].join("\n");
  const result = extractContext("print.ts", source);
  assert.equal(result.html[0].line, 1);
  assert.equal(result.html[0].endLine, 3);
  assert.match(result.html[0].code, /margin:2px"/);
  assert.match(result.html[0].code, /class=\$\{enabled \? `card-\$\{size\(\{ value: 1 \}\)\}` : "plain"\}/);
  assert.doesNotMatch(excerpts(result), /PRIVATE/);
});

test("ignores HTML-looking comments and raw-text bodies, including their nested templates", () => {
  const source = [
    '// <div class="PRIVATE_SOURCE_COMMENT"><style>.PRIVATE_COMMENT{}</style></div>',
    'const email = `<!-- <div class="PRIVATE_HTML_COMMENT">${`<span class="PRIVATE_NESTED_COMMENT">x</span>`} -->',
    '<script>const x="<div class=\'PRIVATE_SCRIPT\'>";${`<span class="PRIVATE_NESTED_SCRIPT">x</span>`}</script>',
    '<textarea><div class="PRIVATE_TEXTAREA"></div></textarea>',
    '<title><span class="PRIVATE_TITLE"></span></title>',
    '<main class="real">PRIVATE_TEXT</main>`;',
  ].join("\n");
  const result = extractContext("email.ts", source);
  assert.ok(result.html.some(e => e.code === '<main class="real">'));
  assert.doesNotMatch(excerpts(result), /PRIVATE/);
});

test("does not duplicate JSX as HTML or extract TypeScript operators as tags", () => {
  const result = extractContext("page.tsx", [
    'const node = <main className="layout"><style>{css}</style></main>;',
    'const compare = a < b && c > d;',
    'const email = "<div class=\'email\'>PRIVATE</div>";',
  ].join("\n"));
  assert.deepEqual(result.html.map(e => e.code), ["<div class='email'>", "</div>"]);
  assert.equal(result.embedded.length, 0);
  assert.doesNotMatch(excerpts(result), /PRIVATE/);
});

test("nested CSS literals are not recursively treated as HTML", () => {
  const source = 'const print = `<style>${makeCss({ selector: `section > a[data-label="<div class=\'not-markup\'>"]` })}</style><div class="real">PRIVATE</div>`;';
  const result = extractContext("print.ts", source);
  assert.equal(result.embedded.length, 1);
  assert.equal(result.html.filter(e => e.code.includes("not-markup")).length, 0);
  assert.ok(result.html.some(e => e.code === '<div class="real">'));
});

test("an unclosed raw-text element cannot consume styles from a later literal", () => {
  const result = extractContext("print.ts", [
    'const broken = `<style>unclosed`;',
    'const good = `<style>.ticket{color:red}</style><div class="ticket">PRIVATE</div>`;',
  ].join("\n"));
  assert.deepEqual(result.embedded.map(e => e.code), [".ticket{color:red}"]);
  assert.equal(result.embedded[0].line, 2);
  assert.doesNotMatch(excerpts(result), /PRIVATE|const good/);
});

test("ordinary string quote escapes retain verbatim attributes and original CRLF line spans", () => {
  const source = [
    "function email() {",
    String.raw`  return "<table><tr><td title=\"PRIVATE > TITLE\" style=\"color:red;--label:a > b\" class=\"cell wide\">PRIVATE_TEXT</td></tr></table>";`,
    "}",
  ].join("\r\n");
  const result = extractContext("synthetic/email.ts", source);
  const cell = result.html.find(e => e.code.startsWith("<td"));
  assert.equal(cell.line, 2);
  assert.equal(cell.endLine, 2);
  assert.equal(cell.code, String.raw`<td style=\"color:red;--label:a > b\" class=\"cell wide\">`);
  assert.doesNotMatch(excerpts(result), /PRIVATE|function email|return/);
});

test("HTML-looking strings in JSX destinations and handlers are not HTML contexts", () => {
  const result = extractContext("page.tsx", String.raw`
    const page = <a href={"<div class='PRIVATE_DESTINATION'>"} onClick={() => send("<style>.PRIVATE_HANDLER{}</style>")} className="real">PRIVATE_TEXT</a>;
  `);
  assert.equal(result.html.length, 0);
  assert.equal(result.embedded.length, 0);
  assert.doesNotMatch(excerpts(result), /PRIVATE/);
});

test("malformed quoted attributes fail closed rather than exporting their private markup", () => {
  const result = extractContext("email.ts", [
    'const broken = `<a title="PRIVATE <span class=\'PRIVATE_FAKE\'>PRIVATE_TEXT</span>`;',
    'const good = `<img src="${privateQr}" alt="PRIVATE_ALT" width="160" style="height:auto" />`;',
  ].join("\n"));
  assert.deepEqual(result.html.map(e => e.code), ['<img width="160" style="height:auto" />']);
  assert.equal(result.html[0].line, 2);
  assert.doesNotMatch(excerpts(result), /PRIVATE|privateQr/);
});

test("dynamic attribute insertions stay omitted while subsequent style attributes survive", () => {
  const source = 'const email = `<div ${privateAttrs({ html: `<span class="PRIVATE">x</span>` })} style="padding:8px">PRIVATE_TEXT</div>`;';
  const result = extractContext("email.ts", source);
  assert.deepEqual(result.html.map(e => e.code), ['<div style="padding:8px">', "</div>"]);
  assert.doesNotMatch(excerpts(result), /PRIVATE|privateAttrs/);
});

test("excluded expressions cannot reappear through the general style-expression collector", () => {
  const source = [
    'const email = `<a',
    ' href="${destination({ color: "PRIVATE_URL_COLOR" })}"',
    ' onclick="${handler({ style: "PRIVATE_HANDLER_STYLE", nested: cn("PRIVATE_HANDLER_CLASS") })}"',
    ' ${attrs({ className: "PRIVATE_DYNAMIC_CLASS" })}',
    ' style="color:${ink}">PRIVATE_BODY</a>',
    '<!-- ${comment({ style: "PRIVATE_COMMENT_STYLE" })} -->',
    '<script>${script({ color: "PRIVATE_SCRIPT_COLOR" })}</script>`;',
    'const page = <a href={url({color:"PRIVATE_JSX_URL"})} onClick={() => cn("PRIVATE_JSX_HANDLER")} className="real" />;',
  ].join("\n");
  const result = extractContext("synthetic/email.tsx", source);
  assert.ok(result.html.some(e => e.code === '<a style="color:${ink}">'));
  assert.ok(result.entries.some(e => e.tag === "a" && e.code.includes('className="real"')));
  assert.doesNotMatch(excerpts(result), /PRIVATE|destination|onclick|handler|href=/);
});
