import ts from "typescript";

/** Static source only: never import/execute application modules or evaluate data. */
export function extractContext(file, text) {
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true,
    file.endsWith("tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const entries = [], imports = [], declarations = [], literalRanges = [];
  const line = n => sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1;
  const add = (node, kind, code = node.getText(sf)) => entries.push({ line: line(node), endLine: sf.getLineAndCharacterOfPosition(node.end).line + 1, kind, code });
  const attrs = /^(className|classNames|.*ClassName|style|styles|.*Style|theme|variant|size|orientation|side|align|position|type|role|hidden|disabled|readOnly|required|multiple|open|checked|selected|indeterminate|autoComplete|data-[\w-]+|aria-[\w-]+|width|height|color|colors|config|fill|stroke|strokeWidth|viewBox|d|points|transform|toastOptions|dangerouslySetInnerHTML)$/;
  function visit(n) {
    if (ts.isStringLiteral(n) || ts.isTemplateLiteralToken(n)) literalRanges.push([n.getStart(sf), n.end]);
    if ((ts.isImportDeclaration(n) || ts.isExportDeclaration(n)) && n.moduleSpecifier && ts.isStringLiteral(n.moduleSpecifier)) {
      imports.push({ line: line(n), specifier: n.moduleSpecifier.text, kind: "static", code: n.getText(sf) });
    }
    if (ts.isCallExpression(n) && n.expression.kind === ts.SyntaxKind.ImportKeyword) {
      imports.push({ line: line(n), specifier: ts.isStringLiteral(n.arguments[0]) ? n.arguments[0].text : n.arguments[0]?.getText(sf), kind: "dynamic", code: n.getText(sf) });
    }
    if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name)) {
      declarations.push({ name: n.name.text, line: line(n), initializer: n.initializer?.getText(sf) });
      // Include token maps, variants and explicit style calculations, not application state/data.
      if (n.initializer && (/CSSProperties/.test(n.type?.getText(sf) || "") ||
          /^(THEMES|TICKET_THEME|SIDEBAR_WIDTH.*|TICKET_PAGE_WIDTH_MM|TICKET_MARGIN_MM|.*[Vv]ariants|.*[Ss]tyles|.*[Cc]ss[Vv]ars|.*[Ss]tyle|ink|colorConfig|chartConfig|COLORS|colors)$/.test(n.name.text))) add(n, "style-definition");
    }
    if (ts.isFunctionDeclaration(n) && n.name) {
      declarations.push({ name: n.name.text, line: line(n) });
      if (/^(ticketPageLayout|placePanel)$/.test(n.name.text)) add(n, "pure-layout-function");
    }
    if (ts.isJsxOpeningElement(n) || ts.isJsxSelfClosingElement(n)) {
      const kept = n.attributes.properties.filter(a => ts.isJsxAttribute(a) && attrs.test(a.name.getText(sf)));
      const values = Object.fromEntries(kept.map(a => [a.name.getText(sf), a.initializer?.getText(sf) ?? "true"]));
      const ancestors = [];
      for (let p = n.parent; p; p = p.parent) {
        if (ts.isJsxElement(p) && p.openingElement !== n) ancestors.unshift(p.openingElement.tagName.getText(sf));
      }
      entries.push({ line: line(n), endLine: sf.getLineAndCharacterOfPosition(n.end).line + 1, kind: "jsx", tag: n.tagName.getText(sf), ancestors, attributes: values,
        code: `<${n.tagName.getText(sf)}${kept.length ? " " + kept.map(a => a.getText(sf)).join(" ") : ""}${n.attributes.properties.some(ts.isJsxSpreadAttribute) ? " /* spread props omitted; may supply additional styling/state */" : ""}${ts.isJsxSelfClosingElement(n) ? " /" : ""}>` });
    }
    if (ts.isJsxClosingElement(n)) add(n, "jsx-close");
    if (ts.isCallExpression(n) && /^(cva|cn|clsx|twMerge)$/.test(n.expression.getText(sf))) add(n, "class-expression");
    if (ts.isCallExpression(n) && /useState/.test(n.expression.getText(sf)) && n.typeArguments?.some(a => /CSSProperties/.test(a.getText(sf)))) add(n, "inline-style-initial-state");
    if (ts.isCallExpression(n) && /^setStyle$/.test(n.expression.getText(sf))) add(n, "computed-style");
    if (ts.isBinaryExpression(n) && /(\.style\b|cssText|style\.setProperty)/.test(n.left.getText(sf))) add(n, "style-mutation");
    if (ts.isCallExpression(n) && /(\.style\.|insertRule|setPos|setCoords|setBounds)/.test(n.expression.getText(sf))) add(n, "computed-position");
    if (ts.isCallExpression(n) && /getBoundingClientRect|getComputedStyle/.test(n.expression.getText(sf))) {
      let p = n.parent;
      while (p && !ts.isArrowFunction(p) && !ts.isFunctionExpression(p) && !ts.isFunctionDeclaration(p)) p = p.parent;
      if (p && p.getText(sf).length < 12000 && !entries.some(e => e.kind === "geometry-producer" && e.line === line(p))) add(p, "geometry-producer");
    }
    if (ts.isPropertyAssignment(n) && /^(style|styles|className|classNames|fill|stroke|backgroundColor|color)$/.test(n.name.getText(sf))) add(n, "presentation-property");
    ts.forEachChild(n, visit);
  }
  visit(sf);
  // HTML generators: export every opening/closing tag, but no body text, link
  // destinations, recipients, QR payloads, or interpolated personal values.
  // Reading template literal source (not evaluated output) preserves CSS expressions.
  const embedded = [];
  for (const m of text.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)) {
    if (m[0].includes("dangerouslySetInnerHTML")) continue;
    embedded.push({ line: text.slice(0, m.index).split("\n").length, kind: "embedded-css", code: m[1] });
  }
  const html = [];
  for (const m of text.matchAll(/<\/?[a-z][a-z0-9-]*(?:\s[^<>]*?)?\/?>/g)) {
    // JSX is already represented with an AST. This pass is for HTML templates.
    if (!/\bstyle\s*=|\bclass\s*=|^<\/?(?:html|head|body|table|tr|td|main|div|span|a|img|h[1-6]|dl|dt|dd|section|article)\b/.test(m[0])) continue;
    if (file.endsWith("tsx") && !literalRanges.some(([start, end]) => m.index >= start && m.index < end)) continue;
    const tag = m[0].match(/^<\/?[\w-]+/)[0];
    const kept = [...m[0].matchAll(/\b(style|class|role|width|height|cellspacing|cellpadding|align)\s*=\s*(["'])([\s\S]*?)\2/g)].map(a => `${a[1]}=${a[2]}${a[3]}${a[2]}`);
    if (!file.endsWith("tsx") || kept.length) html.push({ line: text.slice(0, m.index).split("\n").length, kind: "html-tag", code: `${tag}${kept.length ? " " + kept.join(" ") : ""}>` });
  }
  return { entries, imports, declarations, embedded, html };
}
