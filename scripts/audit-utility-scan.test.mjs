import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import vm from "node:vm";
import { appPath, classTokens, isFixture, sourcesFor, toolchain, utilitySheet } from "./audit-utility-scan.mjs";

const tools = await toolchain();
const entry = resolve(appPath, "src/index.css");
const source = readFileSync(entry, "utf8");
const compiler = await tools.compile(source, { base: dirname(entry), onDependency() {} });

test("uses the actual Tailwind default root plus all explicit source directives", () => {
  assert.equal(compiler.root, null);
  const sources = sourcesFor(compiler, resolve(appPath));
  assert.equal(sources[0].base, resolve(appPath));
  assert.deepEqual(compiler.sources.filter(s => s.negated).map(s => relative(resolve(appPath), resolve(s.base, s.pattern))).sort(),
    ["catalog-benchmark", "workspace-regression"]);
  assert.deepEqual(sourcesFor({ root: "none", sources: [] }, "/unused"), []);
  assert.deepEqual(sourcesFor({ root: { base: "/explicit", pattern: "*" }, sources: [] }, "/unused"),
    [{ base: "/explicit", pattern: "*", negated: false }]);
});

test("real scanner excludes the two fixture trees but still sees other fixtures and docs", () => {
  mkdirSync("generated-artifacts", { recursive: true });
  const temp = mkdtempSync(resolve("generated-artifacts/utility-scan-test-"));
  try {
    mkdirSync(join(temp, ".git"));
    const samples = {
      "src/runtime.tsx": 'className={open ? "w-[1971px]" : "w-[1972px]"}',
      "workspace-regression/nested/fixture.tsx": '"w-[1973px]"',
      "catalog-benchmark/fixture.tsx": '"w-[1974px]"',
      "ticket-regression/fixture.tsx": '"w-[1975px]"',
      "src/runtime.test.mjs": '"w-[1976px]"',
      "docs/notes.md": '"w-[1977px]"',
      "src/dynamic.tsx": 'className={`w-[${width}px]`}',
    };
    for (const [path, content] of Object.entries(samples)) {
      mkdirSync(dirname(join(temp, path)), { recursive: true });
      writeFileSync(join(temp, path), content);
    }
    const remapped = compiler.sources.map(s => ({ ...s, base: resolve(temp, relative(resolve(appPath), s.base)) }));
    const scanner = new tools.Scanner({ sources: sourcesFor({ root: null, sources: remapped }, temp) });
    const candidates = new Set(scanner.scan());
    for (const n of [1971, 1972, 1975, 1976, 1977]) assert.ok(candidates.has(`w-[${n}px]`));
    for (const n of [1973, 1974]) assert.ok(!candidates.has(`w-[${n}px]`));
    assert.ok(!candidates.has("w-[1234px]"), "interpolation does not generate runtime values");
    assert.ok(!scanner.files.some(file => /workspace-regression|catalog-benchmark/.test(file)));
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

test("fixture candidates are excluded by the exporter even when Tailwind scans them", () => {
  const exporter = readFileSync("scripts/export-styling.mjs", "utf8");
  const body = exporter.slice(exporter.indexOf("function isExcluded(f)"), exporter.indexOf("\nconst cssFiles"));
  const excluded = vm.runInNewContext(`const root=${JSON.stringify(appPath)}; ${body}; isExcluded`);
  for (const path of ["src/example.test.mjs", "src/__fixtures__/example.tsx", "ticket-regression/fixture.tsx", "src/.probe.test-bundle.mjs"]) {
    const full = `${appPath}/${path}`;
    assert.ok(excluded(full), full);
    assert.ok(isFixture(full), full);
  }
  assert.equal(excluded(`${appPath}/src/components/AppDialog.tsx`), undefined);
});

test("selector matching handles nested group, peer, arbitrary and escaped class names", () => {
  const names = ["flex", "group-hover/menu-item:opacity-100", "[[data-slot=card-content]_&]:bg-transparent",
    "max-w-[var(--skeleton-width)]", "sm:max-w-[820px]", "space-y-2"];
  const design = tools.__unstable__loadDesignSystem(source, { base: dirname(entry) });
  return design.then(system => {
    for (const [i, css] of system.candidatesToCss(names).entries()) {
      assert.ok(css, names[i]);
      assert.ok(classTokens(css, tools.postcss).has(names[i]), names[i]);
    }
    assert.ok(!classTokens(".flex-col { display:flex }", tools.postcss).has("flex"));
  });
});

test("authored rules cannot falsely satisfy a generated utility check", () => {
  const css = ".flex { display:block } @layer components { .hidden { display:block } } @layer utilities { .grid { display:grid } }";
  const tokens = classTokens(utilitySheet(css, tools.postcss), tools.postcss);
  assert.deepEqual([...tokens], ["grid"]);
  assert.throws(() => utilitySheet(".flex { display:flex }", tools.postcss), /No generated utilities layer/);
});

test("runtime-variable consumers and conditional dialog sizes remain literal scanner candidates", () => {
  const scanner = new tools.Scanner({});
  const cases = {
    "src/components/AppDialog.tsx": ["sm:max-w-[820px]", "sm:max-w-5xl", "sm:max-w-2xl", "bg-white"],
    "src/components/ui/sidebar.tsx": ["max-w-[var(--skeleton-width)]", "w-[var(--sidebar-width)]"],
    "src/components/ui/select.tsx": ["h-[var(--radix-select-trigger-height)]"],
  };
  for (const [file, expected] of Object.entries(cases)) {
    const candidates = new Set(scanner.getCandidatesWithPositions({
      content: readFileSync(join(appPath, file), "utf8"), extension: "tsx",
    }).map(item => item.candidate));
    for (const candidate of expected) assert.ok(candidates.has(candidate), `${file}: ${candidate}`);
  }
});
