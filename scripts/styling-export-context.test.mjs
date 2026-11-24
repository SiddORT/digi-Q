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
