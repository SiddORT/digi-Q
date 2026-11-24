/**
 * Read-only first-party styling export. Generated delivery files stay ignored.
 * Usage: node scripts/export-styling.mjs
 * Never loads application code, environments, databases, browsers or providers.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, realpathSync } from "node:fs";
import { dirname, join, normalize } from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { extractContext } from "./styling-export-context.mjs";
import { replaceDelivery } from "./styling-delivery-transaction.mjs";

function exportSnapshot(output) {
const root = "artifacts/clinicflow";
const snapshot = `${output}/snapshot`;
const require = createRequire(realpathSync(`${root}/node_modules/vite/package.json`));
const postcss = require("postcss");
const sha = value => createHash("sha256").update(value).digest("hex");
const read = path => readFileSync(path, "utf8");
const write = (path, value) => { mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, value); };
const json = (path, value) => write(`${snapshot}/${path}`, JSON.stringify(value, null, 2) + "\n");
const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const all = [...new Set(git("ls-files", "-c", "-o", "--exclude-standard").split("\n"))].sort();
if (existsSync(snapshot)) throw Error(`Output exists. Choose a clean generated directory before exporting: ${snapshot}`);
const baseline = new Map(all.filter(f => /^(artifacts|lib)\//.test(f) && existsSync(f)).map(f => [f, sha(readFileSync(f))]));
const excluded = [];
function isExcluded(f) {
  if (/\/\.[^/]+$/.test(f)) return "hidden temporary/source bundle, not production presentation";
  if (/(\.test\.|\.spec\.|test-bundle|\/(?:test-support|__tests__|__fixtures__|fixtures|generated|dist|node_modules)\/|\.acceptance-|\.feature-harness-)/.test(f)) return "test, fixture, generated source or dependency output";
  if (/^artifacts\//.test(f) && !f.startsWith(`${root}/` ) && !f.startsWith("artifacts/api-server/")) return "separate slide-deck/canvas product";
  if (f.startsWith(`${root}/`) && !f.startsWith(`${root}/src/`) && ![`${root}/index.html`, `${root}/vite.config.ts`, `${root}/package.json`, `${root}/build-server.mjs`, `${root}/server.ts`].includes(f)) return "non-production harness, tooling or auxiliary file";
}
const cssFiles = all.filter(f => /\.(css|scss|sass|less)$/.test(f)).filter(f => {
  const reason = isExcluded(f);
  if (reason) { excluded.push({ path: f, reason }); return false; }
  return f.startsWith(`${root}/src/`) || f.startsWith("lib/") || f.startsWith("artifacts/api-server/src/");
});
const candidates = all.filter(f => /\.(tsx?|[cm]?jsx?|html)$/.test(f) &&
  (f.startsWith(`${root}/src/`) || f.startsWith("lib/") || f.startsWith("artifacts/api-server/src/")) &&
  !isExcluded(f));
const contexts = new Map();
const presentationPattern = /className|classNames|<style\b|style\s*=|cssText|\.style\b|insertRule|CSSProperties|\bcva\(|<main>|<div id="root"|emailShell|emailCard|otpEmailPanel|visitEmailCard/;
for (const file of candidates) {
  const text = read(file);
  if (presentationPattern.test(text) || file.startsWith(`${root}/src/`)) contexts.set(file, extractContext(file, text));
}
// Resolve local imports without guessing runtime paths. External packages remain explicit.
function resolve(from, spec) {
  let target = spec.startsWith("@/") ? `${root}/src/${spec.slice(2)}` :
    spec.startsWith(".") ? normalize(join(dirname(from), spec)) : null;
  if (spec === "@workspace/public-pages") target = "lib/public-pages/src/index.ts";
  if (spec === "@workspace/public-pages/server") target = "lib/public-pages/src/server.ts";
  if (!target) return null;
  return [target, ...[".tsx", ".ts", ".jsx", ".js", ".mjs", "/index.ts", "/index.tsx"].map(e => target + e)].find(existsSync) || null;
}
const edges = [], reached = new Set();
function follow(file) {
  if (reached.has(file)) return;
  reached.add(file);
  const cx = contexts.get(file);
  if (cx) for (const i of cx.imports) {
    const target = resolve(file, i.specifier);
    edges.push({ from: file, ...i, target, externalOrUnresolved: !target });
    if (target) follow(target);
  }
  if (file.endsWith(".css") && existsSync(file)) {
    for (const m of read(file).matchAll(/@import\s+(?:url\()?["']([^"']+)["'][^;]*;/g)) {
      const target = resolve(file, m[1]);
      edges.push({ from: file, line: read(file).slice(0, m.index).split("\n").length, kind: "css-import", specifier: m[1], target, externalOrUnresolved: !target });
      if (target) follow(target);
    }
  }
}
follow(`${root}/src/main.tsx`);
// Retain disconnected source/primitive imports too, clearly marked in the graph.
for (const [file, cx] of contexts) if (!reached.has(file)) for (const i of cx.imports) edges.push({ from: file, ...i, target: resolve(file, i.specifier), notReachedFromBrowserEntry: true });

const sources = [], selectors = [], atRules = [], important = [], embedded = [], dependencies = [];
let combined = "/* VERBATIM SOURCE REFERENCE ONLY — NOT EXECUTABLE REPLACEMENT CSS.\n" +
  " * Alphabetical file order is an inventory order, NOT the runtime cascade.\n" +
  " * @imports, Tailwind directives and separate documents require their original pipelines.\n */\n";
function capture(file, destination, kind, content = readFileSync(file), extra = {}) {
  write(`${snapshot}/${destination}`, content);
  sources.push({ path: file, exportedPath: destination, kind, sourceSha256: sha(readFileSync(file)), exportedSha256: sha(content), bytes: Buffer.byteLength(content), ...extra });
}
for (const file of cssFiles) {
  const text = read(file);
  capture(file, `sources/${file}`, "verbatim-css", text, { reachableFromBrowserEntry: reached.has(file) });
  combined += `\n/* ===== BEGIN ORIGINAL SOURCE: ${file} | sha256:${sha(text)} ===== */\n${text}\n/* ===== END ORIGINAL SOURCE: ${file} ===== */\n`;
  const ast = postcss.parse(text, { from: file });
  const parents = node => { const a = []; for (let p = node.parent; p; p = p.parent) if (p.type === "atrule") a.unshift(`@${p.name} ${p.params}`); return a; };
  ast.walkRules(rule => {
    if (rule.parent?.type === "atrule" && /keyframes$/.test(rule.parent.name)) return;
    selectors.push({ path: file, line: rule.source.start.line, selector: rule.selector, contexts: parents(rule),
      declarations: (rule.nodes || []).filter(n => n.type === "decl").map(n => ({ property: n.prop, value: n.value, important: !!n.important, line: n.source.start.line })) });
  });
  ast.walkAtRules(rule => atRules.push({ path: file, line: rule.source.start.line, name: rule.name, params: rule.params, contexts: parents(rule) }));
  ast.walkDecls(d => { if (d.important) important.push({ path: file, line: d.source.start.line, selector: d.parent.selector, property: d.prop, value: d.value, contexts: parents(d) }); });
}
write(`${snapshot}/reference/COMBINED-VERBATIM-NOT-RUNTIME.css.txt`, combined);
for (const [file, cx] of contexts) {
  if (!cx.entries.length && !cx.embedded.length && !cx.html.length && !/public-pages|email-template|notification-email/.test(file)) continue;
  const relevant = [...cx.entries, ...cx.html].sort((a,b) => a.line - b.line);
  const header = `# Sanitized styling context: ${file}\n\nOriginal source hash: ${sha(read(file))}\n\n` +
    `Browser entry reachability: ${reached.has(file) ? "statically reached (not proof of rendering)" : "not statically reached; retained source/server/primitive"}.\n\n` +
    "These are source excerpts, NOT a compilable module. Source line numbers refer to the original file. " +
    "Text nodes, values/URLs, event handlers, spread props and unrelated business/data code are omitted. " +
    "JSX ancestor chains preserve layout context; runtime children and conditional visibility are not evaluated.\n\n";
  const body = relevant.map(e => `## ${e.kind} — original line ${e.line}${e.ancestors?.length ? `; ancestors: ${e.ancestors.join(" > ")}` : ""}\n\n\`\`\`tsx\n${e.code}\n\`\`\`\n`).join("\n");
  const importText = cx.imports.map(i => `${i.line}: ${i.code}`).join("\n");
  capture(file, `context/${file}.md`, "sanitized-presentation-excerpts", header + `## Imports and integration dependencies\n\n\`\`\`ts\n${importText}\n\`\`\`\n\n` + body);
  // Per-file declarations make dynamic names traceable without exporting records or whole backend modules.
  dependencies.push({ path: file, declarations: cx.declarations.map(({ name, line }) => ({ name, line })), unresolvedRuntime: "Expressions retain source identifiers, not values. See declaration locations; data, refs, viewport and library geometry remain runtime-dependent." });
  for (const e of cx.embedded) {
    embedded.push({ path: file, ...e, section: /VisitTicket|AdminListing/.test(file) ? "print" : file.includes("email") ? "email" : "browser" });
  }
}
json("indexes/embedded-styles.json", embedded);
json("indexes/dynamic-declaration-locations.json", dependencies);
json("indexes/import-graph.json", edges);
json("indexes/selectors.json", selectors);
json("indexes/at-rules.json", atRules);
json("indexes/important-declarations.json", important);
const jsx = [...contexts].flatMap(([path, c]) => c.entries.filter(e => e.kind === "jsx").map(e => ({ path, ...e })));
const expressions = [...contexts].flatMap(([path, c]) => c.entries.filter(e => !["jsx", "jsx-close"].includes(e.kind)).map(e => ({ path, ...e })));
json("indexes/markup-and-state.json", jsx);
json("indexes/style-and-class-expressions.json", expressions);
// Every original source line with a presentation producer is reconciled with context extraction.
const producerLines = [];
for (const [path, cx] of contexts) read(path).split("\n").forEach((text, n) => {
  if (/(<style\b|\bstyle\s*=|\.style\b|cssText|insertRule|CSSProperties|\bcva\(|\bclassName\s*=)/.test(text)) producerLines.push({
    path, line: n + 1, kinds: [...new Set([...cx.entries, ...cx.html, ...cx.embedded].filter(e => e.line <= n+1 && (e.endLine ?? e.line + e.code.split("\n").length - 1) >= n+1).map(e => e.kind))],
    disposition: "Source-only marker; multiline expressions may begin earlier. Full styling attributes/expressions and template CSS are in context. Comments and type annotations are not runtime producers.",
  });
});
json("indexes/producer-line-reconciliation.json", producerLines);
json("indexes/pseudo-and-attribute-tokens.json", selectors.flatMap(s => {
  const tokens = [...s.selector.matchAll(/::?[\w-]+|\[[^\]]+\]/g)].map(m => m[0]);
  return [...new Set(tokens)].map(token => ({ token, path: s.path, line: s.line, selector: s.selector, contexts: s.contexts }));
}));
const configs = [`${root}/index.html`, `${root}/package.json`, "lib/public-pages/package.json"];
for (const f of configs) capture(f, `sources/${f}`, "verbatim-build-context");
capture(`${root}/build-server.mjs`, `sources/${root}/build-server.mjs`, "verbatim-build-configuration");
// Integration-only imports: do not copy server handlers or evaluate configuration.
for (const f of [`${root}/server.ts`, "lib/public-pages/src/server.ts", "lib/public-pages/src/index.ts"]) {
  const cx = extractContext(f, read(f));
  capture(f, `context/${f}.imports.md`, "sanitized-integration-imports",
    `# Integration imports: ${f}\n\nImports only; original line numbers, not a runnable server. Middleware and request/data handling intentionally omitted.\n\n` +
    cx.imports.map(i => `${i.line}: ${i.code}`).join("\n") + "\n");
}
// Pure styling helpers / bounded token section: no patient content model.
capture(`${root}/src/lib/utils.ts`, `sources/${root}/src/lib/utils.ts`, "verbatim-class-merge-helper");
for (const f of [`${root}/src/components/row-menu-position.ts`]) {
  if (existsSync(f)) capture(f, `sources/${f}`, "verbatim-pure-presentation-geometry-helper");
}
const tokenFile = `${root}/src/components/tickets/ticket-model.ts`;
const tokenText = read(tokenFile);
const tokenEnd = tokenText.indexOf("\n", tokenText.indexOf('join(";")')) + 1;
if (!tokenEnd) throw Error("Cannot locate ticket theme-only export boundary");
capture(tokenFile, `context/${tokenFile}.tokens.ts.txt`, "verbatim-theme-only-prefix", tokenText.slice(0, tokenEnd), { originalLines: `1-${tokenText.slice(0, tokenEnd).split("\n").length - 1}` });
const vite = `${root}/vite.config.ts`;
// Build configuration is code, never expanded environment values.
capture(vite, `sources/${vite}`, "verbatim-build-configuration");
const catalogText = read("pnpm-workspace.yaml");
const catalog = catalogText.slice(catalogText.indexOf("catalog:"), catalogText.indexOf("\nminimumReleaseAge:"));
capture("pnpm-workspace.yaml", "context/pnpm-workspace.catalog.yaml.txt", "catalog-only", catalog);
// Resolved package versions without the unfiltered lockfile or dependency source tree.
const pkg = JSON.parse(read(`${root}/package.json`));
for (const [name, declared] of Object.entries({ ...pkg.dependencies, ...pkg.devDependencies })) {
  if (!/tailwind|radix|theme|animate|clsx|class-variance|sonner|vaul|cmdk|recharts|framer|resizable|day-picker|input-otp|lucide|html2canvas|jspdf|vite|react$|react-dom|qrcode|react-icons|embla|esbuild/.test(name)) continue;
  const p = `${root}/node_modules/${name}/package.json`;
  dependencies.push({ package: name, declared, resolved: existsSync(p) ? JSON.parse(read(p)).version : null });
}
json("indexes/package-versions.json", dependencies.filter(d => d.package));
// Tailwind reset/theme are supporting THIRD-PARTY inputs, not first-party CSS.
for (const name of ["tailwindcss", "tw-animate-css"]) {
  const dir = `${root}/node_modules/${name}`;
  if (!existsSync(dir)) continue;
  const files = [];
  const walk = p => { for (const e of readdirSync(p, { withFileTypes: true })) {
    const f = join(p, e.name);
    if (e.isDirectory() && e.name !== "node_modules") walk(f);
    else if (e.isFile() && (/\.css$/.test(f) || /\/LICENSE(?:\.md|\.txt)?$/.test(f))) files.push(f);
  }};
  walk(dir);
  for (const f of files) capture(f, `supporting-third-party/${name}/${f.slice(dir.length+1)}`, "third-party-supporting-input");
}
const stateTests = {
  hover: /:hover\b|hover:/, active: /:active\b|active:/, focus: /:focus\b|focus:/,
  "focus-visible": /:focus-visible\b|focus-visible:/, "focus-within": /:focus-within\b|focus-within:/,
  disabled: /:disabled\b|\[disabled|\[aria-disabled|disabled:/, checked: /:checked\b|state[=\]]+checked|aria-checked|checked:/,
  indeterminate: /:indeterminate|indeterminate/, required: /:required\b|\[required|\.required\b|\brequired(?:=|\s|>)|form-field-required/, optional: /:optional\b|optional/,
  valid: /:valid\b|(?<!in)valid:/, invalid: /:invalid\b|aria-invalid|invalid:/,
  placeholder: /::placeholder|:placeholder-shown|placeholder:/, autofill: /:autofill|:-webkit-autofill|autofill:/,
  "read-only": /:read-only|\[readonly|\[readOnly|read-only:|input-readonly/,
  "selected/open/expanded": /aria-selected|aria-expanded|\[open|data-state|state[=\]]+(open|active)|\.is-expanded|\.active\b/,
  loading: /loading|skeleton|animate-spin|aria-busy/, error: /error|invalid/,
  "dark/theme": /\.dark\b|dark:|data-theme|@theme|theme=/,
  "structural/relational": /:(?:is|where|not|has|nth-[\w-]+|first-[\w-]+|last-[\w-]+|only-[\w-]+|empty|root|scope)\b/,
  "pseudo-elements": /::[\w-]+|:(?:before|after)\b/,
};
const stateIndex = {};
const searchable = [...selectors.map(s => ({ path: s.path, line: s.line, kind: "css-selector", code: s.selector })),
  ...jsx.map(e => ({ path: e.path, line: e.line, kind: "markup/utility", code: e.code })),
  ...expressions];
for (const [state, test] of Object.entries(stateTests)) stateIndex[state] = searchable.filter(e => test.test(e.code));
json("indexes/states.json", stateIndex);
const controlTests = {
  buttons: /button|Button/, links: /\ba\b|Link/, "input/text/email/password/number/tel/url/search": /\binput\b|Input|Password|Phone/,
  textarea: /textarea|Textarea/, "select/combobox": /select|Select|combobox|cmdk/,
  checkbox: /checkbox|Checkbox/, radio: /radio|Radio/, switch: /switch|Switch/,
  "range/slider": /range|Slider|slider/, "date/time": /date|time|Date|Time|dtp-/, "file input": /type=["']?file|FileInput|qr-upload/,
  OTP: /one-time-code|InputOTP|otp|OTP/, labels: /label|Label/, fieldsets: /fieldset|legend|Fieldset/,
  "validation/errors": /invalid|error|Error|form-summary/, tables: /table|Table|thead|tbody|col-actions/,
  menus: /menu|Menu/, tabs: /tab\b|Tabs|dq-tab/, "dialogs/drawers": /Dialog|dialog|drawer|Drawer|Sheet/,
  tooltips: /tooltip|Tooltip|HelpTip|helptip|OverflowText|ov-pop/,
};
const controls = {};
for (const [name, test] of Object.entries(controlTests)) controls[name] = searchable.filter(e => test.test(e.code));
json("indexes/controls.json", controls);
const duplicate = new Map();
for (const s of selectors) { const a = duplicate.get(s.selector) || []; a.push({ path: s.path, line: s.line, contexts: s.contexts }); duplicate.set(s.selector,a); }
json("indexes/repeated-selectors.json", [...duplicate].filter(([,v]) => v.length > 1).map(([selector, occurrences]) => ({ selector, occurrences, interpretation: "Potential overlap, not a proven computed-style conflict; check layers, predicates, properties, specificity and runtime loading." })));
for (const f of ["README.md", "CASCADE.md", "HANDOFF.md", "SECTIONS.md", "CONTROL-STATES.md", "DELIVERY.md"]) {
  capture(`docs/styling-export/${f}`, f, "review-guide");
}
const stateMd = Object.entries(stateIndex).map(([state, matches]) =>
  `## ${state}\n\n${matches.length ? `${matches.length} static source matches (not exhaustive per-control coverage).` : "**Gap: no explicit source styling match found. Native browser behavior may still apply.**"}\n\n` +
  matches.slice(0, 12).map(m => `- \`${m.path}:${m.line}\` (${m.kind})`).join("\n") +
  (matches.length > 12 ? "\n- Complete, untruncated evidence: `indexes/states.json`." : "")).join("\n\n");
write(`${snapshot}/STATE-INVENTORY.md`, "# State inventory\n\n" + stateMd);
write(`${snapshot}/CONTROL-INVENTORY.md`, "# Control inventory\n\n" +
  "All counts are lexical static evidence, not proof a given state applies to every control. Complete source references and expressions are in `indexes/controls.json` and `indexes/states.json`.\n\n" +
  Object.entries(controls).map(([name, hits]) => `## ${name}\n\n${hits.length ? `${hits.length} source matches.` : "Gap: no explicit implementation discovered."}\n\n` +
    hits.slice(0,8).map(e => `- \`${e.path}:${e.line}\` (${e.kind})`).join("\n")).join("\n\n") +
  "\n\n## Coverage qualifications\n\nSee CONTROL-STATES.md for implemented families versus gaps. Native color, month and week inputs have no dedicated semantic sizing in compact-ui.css; generic input rules/native chrome can apply. Range is intentionally excluded from that family, but clinic-settings.css has native range styling and the retained Radix Slider primitive has utility styling. Retained primitives are not necessarily mounted by any production route. Native `:optional`, `:valid`, `:indeterminate` and autofill need individual review where the state index has no CSS/utility evidence; a required prop or error message alone is not styling for those native pseudo-classes. OTP uses ordinary one-time-code inputs and retained InputOTP utility definitions; email OTP is separate.\n");
json("indexes/source-discovery.json", { scannedSourceCandidates: candidates, discoveredCss: cssFiles, excludedStyleFiles: excluded,
  presentationContextSources: sources.filter(s => s.kind === "sanitized-presentation-excerpts").map(s => s.path),
  candidateDispositions: candidates.map(path => ({path, disposition: sources.some(s => s.path === path && s.kind === "sanitized-presentation-excerpts") ? "sanitized presentation exported" : contexts.has(path) ? "no retained presentation entries; imports may remain in graph" : "no supported presentation marker; business/data source omitted"})),
  exportedSourceInventory: sources.map(({path, exportedPath, kind}) => ({path, exportedPath, kind})),
  policy: "All nonignored tracked and untracked source paths inspected; no environment values, live records, browser sessions or build artifacts read. Ignore rules and explicit exclusions are part of the scope." });
const identity = sha(cssFiles.map(f => `${f}:${sha(read(f))}`).join("\n") + sources.map(s => `${s.path}:${s.sourceSha256}`).join("\n"));
const manifest = {
   schemaVersion: 2, snapshotId: `clinicflow-styling-${identity.slice(0,16)}`, createdAt: new Date().toISOString(),
  sourceCommit: git("rev-parse", "HEAD"), sourceWorkingTreeStatusAtCapture: git("status", "--short"),
  scope: "ClinicFlow/DigiQ first-party browser styles, shared presentation, server email and printable tickets. No redesign.",
  combinedReferenceOrder: "Alphabetical original CSS paths, never runtime cascade order; embedded CSS is indexed separately.",
  exclusions: ["Secrets and environment values", "Personal/live records, DB dumps, storage/uploads and session data", "Whole unfiltered application/backend source", "Separate slide-deck/canvas artifacts", "Tests, fixtures, generated temporary bundles, build outputs and dependency directories (except explicitly labelled licensed CSS inputs)"],
  limitations: ["No live rendered checks; source snapshot only", "No production build or fetched fonts; generated utilities are not emitted here", "Runtime props, record-specific themes/logos, conditional classes, computed geometry, library-injected rules and font responses remain dynamic", "Context excerpts intentionally omit business logic, content and event handlers; spreads can add styling at runtime", "Installed supporting dependency inputs are not authoritative first-party source"],
  sources,
};
json("manifest.json", manifest);
// Make a standalone safe HTML overview; it never executes source or fetches assets.
const escape = s => s.replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
const overview = ["README.md","DELIVERY.md","SECTIONS.md","CONTROL-INVENTORY.md","CONTROL-STATES.md","STATE-INVENTORY.md","CASCADE.md","HANDOFF.md"];
write(`${snapshot}/INDEX.html`, `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ClinicFlow full styling snapshot</title><style>body{font:15px/1.6 system-ui,sans-serif;color:#172a4a;background:#f3f7fc;margin:0}main{max-width:1080px;margin:auto;padding:28px}article{background:white;border:1px solid #ccd7e6;border-radius:12px;padding:24px;margin:20px 0}pre{white-space:pre-wrap;overflow-wrap:anywhere;font:14px/1.6 system-ui,sans-serif}a{color:#1552b0}a:focus-visible{outline:2px solid #1552b0}</style><main><h1>ClinicFlow / DigiQ — complete styling source snapshot</h1><p>${escape(manifest.snapshotId)} · ${cssFiles.length} first-party stylesheets · ${selectors.length} CSS rule records · ${jsx.length} markup records</p><p>Source-only handoff. No application styling or behavior changed. Open this index offline; the archive also contains searchable JSON evidence and path-preserving source files.</p><nav>${overview.map(f => `<a href="#${f}">${f}</a>`).join(" · ")}</nav>${overview.map(f => `<article id="${f}"><h2>${f}</h2><pre>${escape(read(`${snapshot}/${f}`))}</pre></article>`).join("")}<article><h2>Complete path-preserving stylesheet list</h2><pre>${escape(cssFiles.join("\n"))}</pre></article></main></html>`);
const missing = cssFiles.filter(f => !sources.some(s => s.path === f && s.kind === "verbatim-css"));
const altered = [...baseline].filter(([f,h]) => sha(readFileSync(f)) !== h).map(([f]) => f);
const hashFailures = sources.filter(s => sha(readFileSync(`${snapshot}/${s.exportedPath}`)) !== s.exportedSha256);
// Conservative source-content scan; never inspect workspace environments/secrets.
const sensitivePatterns = [/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/, /\b(?:sk_live_|sk_test_|pk_live_|whsec_)[A-Za-z0-9]{16,}/, /postgres(?:ql)?:\/\/[^:\s]+:[^@\s]+@/, /\bAKIA[A-Z0-9]{16}\b/, /eyJ[A-Za-z0-9_-]{16,}\.eyJ[A-Za-z0-9_-]{16,}\.[A-Za-z0-9_-]+/];
const sensitiveFindings = [];
const deliveredFiles = [];
function deliveryWalk(dir) {
  for (const e of readdirSync(dir, { withFileTypes:true })) {
    const path = join(dir,e.name);
    if(e.isDirectory()) deliveryWalk(path); else if(e.isFile()) deliveredFiles.push(path);
  }
}
deliveryWalk(snapshot);
for (const path of deliveredFiles) for (let i=0;i<sensitivePatterns.length;i++) if (sensitivePatterns[i].test(read(path))) sensitiveFindings.push({ path:path.slice(snapshot.length+1), pattern:i });
if (missing.length || altered.length || hashFailures.length || sensitiveFindings.length) throw Error(JSON.stringify({ missing, altered, hashFailures, sensitiveFindings }));
const verification = {
  snapshotId: manifest.snapshotId, firstPartyCssDiscovered: cssFiles.length,
  firstPartyCssExportedVerbatim: sources.filter(s=>s.kind==="verbatim-css").length,
  excludedStyles: excluded.length, cssRulesIndexed: selectors.length, sourceFilesWithContext: sources.filter(s=>s.kind==="sanitized-presentation-excerpts").length,
  markupRecords: jsx.length, embeddedCssBlocks: embedded.length, producerMarkers: producerLines.length,
  allExportedMaterialPatternScanned: deliveredFiles.length,
  applicationFilesCompared: baseline.size, applicationFilesChanged: altered, missingCss: missing, hashFailures, sensitivePatternFindings: sensitiveFindings,
  privacy: "Source-only extraction; no env/secrets, databases, network, runtime records, screenshots, storage or sessions accessed. Automated pattern scan is not a proof of absence of all sensitive content.",
  runtimeChecks: "Not run: no app or behavior changes. No assertion about rendered state coverage or actual computed cascade.",
  checks: ["First-party CSS discovery/export set equality", "Byte-for-byte stylesheet SHA-256 equality", "Exported file hash integrity", "Protected application/shared source hash equality", "Known credential material pattern scan"],
};
json("verification.json", verification);
const verificationText = `# Snapshot verification\n\nSnapshot: ${manifest.snapshotId}\n\n` +
  `- ${cssFiles.length}/${cssFiles.length} discovered first-party CSS files exported byte-for-byte; no selectors/declarations pruned.\n` +
  `- ${selectors.length} CSS rule records, ${jsx.length} JSX markup records, ${embedded.length} embedded CSS blocks.\n` +
  `- ${verification.sourceFilesWithContext} files have sanitized presentation excerpts; original source hashes retained.\n` +
  `- ${baseline.size} application/shared source files compared: **zero changed**.\n` +
  "- Export hashes and conservative secret-pattern scan passed. No live data or environment values accessed.\n" +
  "- The packaging gate verifies CRC, fresh extraction, every delivered file checksum, manifest/discovery coverage, internal bundle references and current source hashes. See DELIVERY-VERIFICATION.json beside the ZIP.\n" +
  "- Rendered checks: **not performed**. This is a read-only source export, not an application release or a claim of cross-role state coverage.\n" +
  "- Scope/exclusions/dynamic limits: manifest.json. Full discovery reconciliation: indexes/source-discovery.json.\n";
write(`${snapshot}/VERIFICATION.md`, verificationText);
execFileSync("python3", ["scripts/styling-delivery.py", "package", output, "--workspace", "."], { stdio: "inherit" });
console.log(JSON.stringify(verification, null, 2));
}

const destination = "generated-artifacts/clinicflow-styling";
replaceDelivery(destination, exportSnapshot);
const report = readFileSync(`${destination}/DELIVERY-VERIFICATION.json`, "utf8");
writeFileSync("docs/styling-export/VERIFICATION.md",
  readFileSync(`${destination}/snapshot/VERIFICATION.md`, "utf8") +
  "\n## Independently extracted delivery evidence\n\nUpload **clinicflow-complete-styling.zip**, not this documentation directory.\n\n```json\n" + report + "```\n");
