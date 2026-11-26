/**
 * Isolated, source-only production utility audit. No server, browser, env file,
 * provider or database is opened. Run: node scripts/audit-utility-scan.mjs
 * Raw builds/inventories stay ignored; only sanitized findings belong in docs.
 */
import { copyFileSync, mkdirSync, readFileSync, readdirSync, realpathSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, extname, join, relative, resolve } from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

export const appPath = "artifacts/clinicflow";
export const hash = data => createHash("sha256").update(data).digest("hex");

export function classTokens(css, postcss) {
  const tokens = new Set();
  postcss.parse(css).walkRules(rule => {
    for (const match of rule.selector.matchAll(/\.((?:\\[0-9a-fA-F]{1,6}\s?|\\.|[\w-]|[^\0-\x7f])+)/g)) {
      tokens.add(match[1].replace(/\\([0-9a-fA-F]{1,6})\s?|\\(.)/g,
        (_, hex, character) => hex ? String.fromCodePoint(parseInt(hex, 16)) : character));
    }
  });
  return tokens;
}

export function utilitySheet(css, postcss) {
  const layers = [];
  postcss.parse(css).walkAtRules("layer", layer => {
    if (layer.params === "utilities" && layer.nodes) layers.push(layer.toString());
  });
  if (!layers.length) throw Error("No generated utilities layer found");
  return layers.join("\n");
}

// Mirrors the presentation export's test/fixture classification, not Tailwind's
// scan policy. Kept separate deliberately: the audit must expose the difference.
export function isFixture(path) {
  return /(\.test\.|\.spec\.|test-bundle|\/(?:test-support|__tests__|__fixtures__|fixtures|generated|dist|node_modules)\/|\.acceptance-|\.feature-harness-)/.test(path)
    || /\/(?:workspace-regression|catalog-benchmark|auth-regression|owner-booking-regression|ticket-regression)\//.test(path);
}

export async function toolchain() {
  const require = createRequire(realpathSync(`${appPath}/node_modules/@tailwindcss/vite/package.json`));
  const node = await import(pathToFileURL(require.resolve("@tailwindcss/node")));
  const { Scanner } = require("@tailwindcss/oxide");
  const postcss = createRequire(realpathSync(`${appPath}/node_modules/vite/package.json`))("postcss");
  return { ...node, Scanner, postcss };
}

export function sourcesFor(compiler, base) {
  return [
    ...(compiler.root === "none" ? [] : compiler.root === null
      ? [{ base, pattern: "**/*", negated: false }]
      : [{ ...compiler.root, negated: false }]),
    ...compiler.sources,
  ];
}

export async function audit() {
  const root = process.cwd();
  const output = resolve("generated-artifacts/utility-scan", new Date().toISOString().replace(/[:.]/g, "-"));
  const sandbox = join(output, "workspace");
  mkdirSync(sandbox, { recursive: true });
  // Prevent a parent ignore rule from suppressing this disposable repository.
  mkdirSync(join(sandbox, ".git"));
  const files = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" }).split("\0").filter(Boolean)
    .filter(file => file.startsWith(`${appPath}/`) && !/(^|\/)\.env(?:\.|$)/.test(file)
      && !/\/(?:dist|node_modules|test-results|playwright-report)\//.test(file));
  const before = new Map(files.map(file => [file, hash(readFileSync(file))]));
  for (const file of files) {
    const target = join(sandbox, file);
    mkdirSync(dirname(target), { recursive: true });
    copyFileSync(file, target);
  }
  copyFileSync(".gitignore", join(sandbox, ".gitignore"));
  copyFileSync("tsconfig.base.json", join(sandbox, "tsconfig.base.json"));
  // TypeScript project references require the sibling library configuration.
  // The client compiler may read source modules, but never executes them.
  symlinkSync(resolve("lib"), join(sandbox, "lib"), "dir");
  const app = join(sandbox, appPath);
  symlinkSync(resolve(`${appPath}/node_modules`), join(app, "node_modules"), "dir");
  // A new process gets ONLY public build controls, not the workspace environment.
  const child = execFileSync(process.execPath, [fileURLToPath(import.meta.url), "--isolated-build", app, output], {
    env: { PATH: process.env.PATH, NODE_ENV: "production", PORT: "3000", BASE_PATH: "/" },
    encoding: "utf8", maxBuffer: 4 * 1024 * 1024,
  });
  writeFileSync(join(output, "build.log"), child);
  const { compile, Scanner, postcss, __unstable__loadDesignSystem } = await toolchain();
  const entry = join(app, "src/index.css");
  const source = readFileSync(entry, "utf8");
  const compiler = await compile(source, { base: dirname(entry), onDependency() {} });
  const scanner = new Scanner({ sources: sourcesFor(compiler, app) });
  const candidates = scanner.scan().sort();
  const design = await __unstable__loadDesignSystem(source, { base: dirname(entry) });
  const candidateCss = design.candidatesToCss(candidates);
  const generated = readFileSync(join(output, "transformed-index.css"), "utf8");
  const generatedUtilities = utilitySheet(generated, postcss);
  writeFileSync(join(output, "generated-utilities.css"), generatedUtilities);
  const generatedClasses = classTokens(generatedUtilities, postcss);
  if (!generatedClasses.has("sm:max-w-[820px]")) throw Error("Missing generated utility capture");
  const cssAssets = readdirSync(join(output, "dist/assets")).filter(file => file.endsWith(".css"));
  const emittedCss = cssAssets.map(file => readFileSync(join(output, "dist/assets", file), "utf8")).join("\n");
  const emittedClasses = classTokens(utilitySheet(emittedCss, postcss), postcss);
  const owners = new Map();
  for (const file of scanner.files) {
    const text = readFileSync(file, "utf8");
    for (const { candidate, position } of scanner.getCandidatesWithPositions({ content: text, extension: extname(file).slice(1) })) {
      if (!owners.has(candidate)) owners.set(candidate, []);
      owners.get(candidate).push({
        path: `${appPath}/${relative(app, file)}`,
        line: text.slice(0, position).split("\n").length,
      });
    }
  }
  const utilities = [];
  for (let i = 0; i < candidates.length; i++) {
    if (!candidateCss[i]) continue;
    const locations = owners.get(candidates[i]) || [];
    utilities.push({
      candidate: candidates[i],
      generated: generatedClasses.has(candidates[i]),
      emitted: emittedClasses.has(candidates[i]),
      fixtureOnly: locations.length > 0 && locations.every(location => isFixture(location.path)),
      auxiliaryOnly: locations.length > 0 && locations.every(location =>
        !location.path.startsWith(`${appPath}/src/`) || isFixture(location.path)),
      locations,
    });
  }
  const result = {
    scope: "Tracked ClinicFlow artifact snapshot; installed dependency links; original Vite config, no .env or private environment; frontend build only",
    versions: Object.fromEntries(["vite", "tailwindcss", "@tailwindcss/vite"].map(name =>
      [name, JSON.parse(readFileSync(`${appPath}/node_modules/${name}/package.json`, "utf8")).version])),
    sourceHashes: Object.fromEntries(["src/index.css", "vite.config.ts"].map(file => [file, hash(readFileSync(`${appPath}/${file}`))])),
    exporterHash: hash(readFileSync("scripts/export-styling.mjs")),
    generatedHash: hash(generated),
    generatedUtilitiesHash: hash(generatedUtilities),
    emittedCss: cssAssets.map(file => ({
      file, bytes: readFileSync(join(output, "dist/assets", file)).length,
      sha256: hash(readFileSync(join(output, "dist/assets", file))),
    })),
    scannedFiles: scanner.files.map(file => `${appPath}/${relative(app, file)}`).sort(),
    utilities,
  };
  for (const [file, digest] of before) {
    if (hash(readFileSync(join(root, file))) !== digest) throw Error(`Source changed during audit: ${file}`);
  }
  writeFileSync(join(output, "audit.json"), JSON.stringify(result, null, 2) + "\n");
  console.log(JSON.stringify({
    output: relative(root, output), versions: result.versions, scannedFiles: result.scannedFiles.length,
    utilityCandidates: utilities.length,
    fixtureOnly: utilities.filter(item => item.fixtureOnly && item.generated).map(item => ({ candidate: item.candidate, locations: item.locations })),
    auxiliaryOnly: utilities.filter(item => item.auxiliaryOnly).map(item => ({ candidate: item.candidate, locations: item.locations })),
    notMatchedInBuild: utilities.filter(item => !item.generated || !item.emitted).map(item => item.candidate),
    protectedFilesUnchanged: before.size,
  }, null, 2));
  if (utilities.some(item => !item.generated || !item.emitted)) throw Error("Utility scan/build parity failed; inspect the ignored audit inventory");
  return result;
}

if (process.argv[2] === "--isolated-build") {
  const [, , , app, output] = process.argv;
  process.chdir(app);
  const { build } = await import(pathToFileURL(realpathSync(join(app, "node_modules/vite/dist/node/index.js"))));
  await build({
    configFile: join(app, "vite.config.ts"),
    envFile: false,
    build: { outDir: join(output, "dist"), emptyOutDir: true },
    plugins: [{
      name: "audit-capture-generated-css",
      // After Tailwind's pre-transform, before Vite's CSS-to-JS transform.
      enforce: "pre",
      transform(code, id) {
        if (id === join(app, "src/index.css")) writeFileSync(join(output, "transformed-index.css"), code);
      },
    }],
  });
} else if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await audit();
}
