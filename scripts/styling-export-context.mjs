import ts from "typescript";

// Deliberately local to source literals: no symbol resolution, application imports,
// helper execution, interpolation evaluation or runtime HTML reconstruction.
function extractLiteralHtml(sf, text, literals) {
  const html = [], embedded = [];
  const excludedExpressions = new Set();
  const allowed = new Set(["style", "class", "role", "width", "height", "cellspacing", "cellpadding", "align"]);
  const rawTextTags = new Set(["script", "textarea", "title"]);
  const location = (start, end) => ({
    line: sf.getLineAndCharacterOfPosition(start).line + 1,
    endLine: sf.getLineAndCharacterOfPosition(end).line + 1,
  });
  const isLiteral = n => ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n) || ts.isTemplateExpression(n);
  function nested(n) {
    if (ts.isJsxAttribute(n) || ts.isJsxSpreadAttribute(n)) return;
    if (isLiteral(n)) scan(n);
    else ts.forEachChild(n, nested);
  }
  function scan(n) {
    const start = n.getStart(sf) + 1, end = n.end - 1;
    const holes = new Map();
    if (ts.isTemplateExpression(n)) {
      let token = n.head;
      for (const span of n.templateSpans) {
        // Head/middle tokens end in `${`; the next literal begins at `}`.
        holes.set(token.end - 2, { end: span.literal.getStart(sf) + 1, expression: span.expression });
        token = span.literal;
      }
    }
    const skipHole = p => holes.get(p)?.end;
    // Recognize ordinary source-escaped quotes/backslashes without cooking CSS
    // or rebuilding escape-encoded tag/attribute names. Excerpts stay verbatim.
    const charAt = p => text[p] === "\\" && /["'\\]/.test(text[p + 1] ?? "")
      ? { value: text[p + 1], width: 2 } : { value: text[p], width: 1 };
    const tagName = /[a-z][a-z0-9-]*/iy, attrName = /[\w:-]+/y;
    const matchAt = (pattern, p) => {
      pattern.lastIndex = p;
      return pattern.exec(text)?.[0];
    };
    function tagAt(pos) {
      let p = pos + 1;
      const closing = text[p] === "/";
      if (closing) p++;
      const name = matchAt(tagName, p);
      if (!name) return null;
      p += name.length;
      if (!/[\s/>]/.test(text[p] ?? "")) return null;
      const kept = [];
      while (p < end) {
        if (skipHole(p)) {
          excludedExpressions.add(holes.get(p).expression);
          p = skipHole(p);
          continue;
        }
        if (/\s/.test(text[p])) { p++; continue; }
        if (text[p] === ">" || text.slice(p, p + 2) === "/>") {
          return { start: pos, end: p + (text[p] === "/" ? 2 : 1), name: name.toLowerCase(), sourceName: name,
            closing, selfClosing: text[p] === "/", kept };
        }
        const attrStart = p;
        const attr = matchAt(attrName, p);
        if (!attr) return { invalid: true, end }; // Fail closed within this literal.
        p += attr.length;
        while (p < end && /\s/.test(text[p])) p++;
        if (text[p] !== "=") continue;
        p++;
        while (p < end && /\s/.test(text[p])) p++;
        const first = charAt(p);
        const quote = first.value === '"' || first.value === "'" ? first.value : null;
        if (quote) p += first.width;
        let complete = !quote;
        while (p < end) {
          if (skipHole(p)) {
            if (!allowed.has(attr.toLowerCase())) excludedExpressions.add(holes.get(p).expression);
            p = skipHole(p);
            continue;
          }
          const char = charAt(p);
          if (quote ? char.value === quote : /[\s>]/.test(char.value) || text.slice(p, p + 2) === "/>") {
            if (quote) { p += char.width; complete = true; }
            break;
          }
          p += char.width;
        }
        if (!complete) return { invalid: true, end };
        if (!closing && allowed.has(attr.toLowerCase())) kept.push(text.slice(attrStart, p));
      }
      return { invalid: true, end };
    }
    function rawEnd(from, name) {
      for (let p = from; p < end; p++) {
        if (skipHole(p)) {
          if (name !== "style") excludedExpressions.add(holes.get(p).expression);
          p = skipHole(p) - 1;
          continue;
        }
        if (text[p] !== "<" || text[p + 1] !== "/") continue;
        const tag = tagAt(p);
        if (tag?.closing && tag.name === name) return tag;
      }
      return null;
    }
    for (let p = start; p < end;) {
      const hole = holes.get(p);
      if (hole) {
        // Only body interpolations may contribute nested HTML. Literals in
        // destinations/handlers/other attributes and CSS never become markup.
        nested(hole.expression);
        p = hole.end;
        continue;
      }
      if (text.slice(p, p + 4) === "<!--") {
        p += 4;
        while (p < end && text.slice(p, p + 3) !== "-->") {
          if (skipHole(p)) excludedExpressions.add(holes.get(p).expression);
          p = skipHole(p) || p + 1;
        }
        p += 3;
        continue;
      }
      if (text[p] !== "<") { p++; continue; }
      const tag = tagAt(p);
      if (!tag) { p++; continue; }
      if (tag.invalid) { p = tag.end; continue; }
      html.push({ ...location(p, tag.end), kind: "html-tag",
        code: `<${tag.closing ? "/" : ""}${tag.sourceName}${tag.kept.length ? " " + tag.kept.join(" ") : ""}${tag.selfClosing ? " /" : ""}>` });
      if (!tag.closing && (tag.name === "style" || rawTextTags.has(tag.name))) {
        const close = rawEnd(tag.end, tag.name);
        if (tag.name === "style" && close) {
          embedded.push({ ...location(p, close.end), kind: "embedded-css", code: text.slice(tag.end, close.start) });
        }
        // Missing raw-text closes are bounded by this literal, never the module.
        p = close?.start ?? end;
      } else p = tag.end;
    }
  }
  for (const n of literals) {
    let parent = n.parent;
    // JSX attributes already have a separate AST export policy; do not promote
    // strings in their handlers, destinations or labels into HTML contexts.
    while (parent && !isLiteral(parent) && !ts.isJsxAttribute(parent) && !ts.isJsxSpreadAttribute(parent)) parent = parent.parent;
    if (!parent) scan(n);
  }
  const order = (a, b) => a.line - b.line;
  return { html: html.sort(order), embedded: embedded.sort(order), excludedExpressions };
}

/** Static source only: never import/execute application modules or evaluate data. */
export function extractContext(file, text) {
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true,
    file.endsWith("tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const entries = [], imports = [], declarations = [], literals = [];
  function collectLiterals(n) {
    if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n) || ts.isTemplateExpression(n)) literals.push(n);
    ts.forEachChild(n, collectLiterals);
  }
  collectLiterals(sf);
  const { embedded, html, excludedExpressions } = extractLiteralHtml(sf, text, literals);
  const line = n => sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1;
  const add = (node, kind, code = node.getText(sf)) => entries.push({ line: line(node), endLine: sf.getLineAndCharacterOfPosition(node.end).line + 1, kind, code });
  const attrs = /^(className|classNames|.*ClassName|style|styles|.*Style|theme|variant|size|orientation|side|align|position|type|role|hidden|disabled|readOnly|required|multiple|open|checked|selected|indeterminate|autoComplete|data-[\w-]+|aria-[\w-]+|width|height|color|colors|config|fill|stroke|strokeWidth|viewBox|d|points|transform|toastOptions|dangerouslySetInnerHTML)$/;
  function visit(n) {
    if (excludedExpressions.has(n) || (ts.isJsxAttribute(n) && !attrs.test(n.name.getText(sf))) || ts.isJsxSpreadAttribute(n)) return;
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
  return { entries, imports, declarations, embedded, html };
}
