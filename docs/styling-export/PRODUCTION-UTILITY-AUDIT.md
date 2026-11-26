# Production utility scan audit

## Result — 2026-11-24

The isolated **frontend production build passed** using the original
`artifacts/clinicflow/vite.config.ts`. All **810 compilable scanned utility
candidates** were present in both the generated `@layer utilities` and the final
minified CSS asset. This establishes class emission, not visual correctness,
runtime reachability, approved design values or cascade winners.

- **637 files scanned**, including **184 test/fixture files** (paths containing
  `.test.`, `.spec.`, `test-bundle` or a regression directory).
- **31 utility candidates** also occurred in those test/fixture files.
- **Zero fixture-exclusive utility candidates** were established by lexical
  source ownership in this snapshot. The 31 had other source occurrences.
  Other occurrences can be prose, identifiers or unused primitives; they do
  **not** prove that a utility is actually used by the mounted application.
- **Six generated utilities had documentation-only provenance**, listed below.
- **No concrete missing runtime-dependent utility was established** by the
  bounded source/build probes below. This is not an exhaustive runtime guarantee.

No application stylesheet, Vite configuration, exporter, dependency or production
setting was changed. Generated declarations are **not approved replacements**
for the authored source handoff.

## Isolation, inputs and reproduction

Run from the repository root:

```sh
node scripts/audit-utility-scan.mjs
node --test scripts/audit-utility-scan.test.mjs scripts/styling-export-context.test.mjs
```

The runner copies tracked ClinicFlow files into a new ignored directory under
`generated-artifacts/utility-scan/`. It omits environment files and build/report
outputs, establishes a disposable Git ignore boundary, copies the root TypeScript
base configuration, and links installed dependencies and sibling library sources
for module/TypeScript reference resolution. It does not install packages.

The build child receives only `PATH`, `NODE_ENV=production`, `PORT=3000` and
`BASE_PATH=/`. The original config's `loadEnv` points at the isolated root, which
contains no `.env` files; Vite's automatic env loading is also disabled.
Public-clinic middleware is a dev-server hook and is not started.
The command builds the browser assets only, **not** the package script's subsequent
server bundle. Browser/client modules are compiled, not executed.

No web server, browser, database, account session, provider, private record,
network font request, deployment or storage operation was used.
SHA-256 checks confirmed all **783 copied application files remained unchanged**.
The working tree had no pre-existing changes when the audit began.

**Reproduction boundary:** this is a tracked-source snapshot with current installed
dependencies, not a measurement of a published deployment or every possible local
untracked/ignored file. Installed packages and sibling libraries are linked rather
than copied or evaluated as server modules. Local untracked scan inputs, different
dependency installations, build controls or future source files can change output.
The original application `dist` and running workflows are untouched.

Installed versions: Vite **7.3.8**, `tailwindcss` CSS package **4.3.3**,
`@tailwindcss/vite` **4.3.5**; the plugin resolves `@tailwindcss/node` and
`@tailwindcss/oxide` **4.3.5**. These observed versions were not normalized.
Rollup reported existing dependency annotation warnings and a large-chunk warning;
neither prevented emission.

## Scan policy versus the handoff

`src/index.css:2` imports Tailwind without `source(none)` or an explicit allowlist.
Lines **9–10** negate only `../workspace-regression` and `../catalog-benchmark`.
The Tailwind Vite plugin uses the resolved Vite project root for default discovery;
`vite.config.ts` sets it to the ClinicFlow artifact and uses
`tailwindcss({ optimize: false })`. CSS minification still occurs in Vite's
production extraction; plugin optimization and final asset minification differ.

The installed compiler's source directives and scanner were used, not a substitute
glob. Neither negated tree appeared in the measured file list. In contrast,
`auth-regression`, `owner-booking-regression`, `ticket-regression`, source `.test.mjs`
files, hidden test bundles and Markdown documentation were scanned.

`scripts/export-styling.mjs:29–41` intentionally has a **different purpose**:
it excludes tests/specs/fixtures/generated output, hidden temporary files and
non-production auxiliary files from the source handoff. It retains selected
presentation producers under `lib` and the API server as well. That export
inventory is not Tailwind's build scan policy, nor should its broad server/email
inventory automatically become a browser scan allowlist.

This confirms the warning in `CASCADE.md`: two negative directives are not an
exhaustive allowlist. Scanning an unimported fixture does not mean its module is
included in the application JavaScript bundle.

## Source evidence

Paths in this section are relative to `artifacts/clinicflow/`.

### Documentation-only generated utilities

| Utility candidate | Sole observed lexical source |
| --- | --- |
| `pl-10` | `restoration-shared.md:11` |
| `min-h-[43px]` | `restoration-shared.md:12` |
| `xl:flex-wrap` | `restoration-shared.md:27` |
| `md:p-8` | `restoration-shared.md:31` |
| `row-1` | `docs/uniformity-completion.md:93` |
| `underline` | `docs/workspace-completion.md:41` |

All six were present in the actual generated utility layer and final asset.
These are scan-contamination evidence, **not recommendations to use those values**.

### Fixture exposure without proven exclusive output

For example, `border` occurs in
`ticket-regression/tests/appointment-details.spec.ts:454` as well as
`src/components/AppDialog.tsx:130` and `src/components/ui/input.tsx:10`.
`block` occurs in `ticket-regression/NotificationTemplatesFixture.tsx:10`
and `src/components/ClinicRegistrationWizard.tsx:210`.
These demonstrate fixture exposure, not fixture-exclusive style rules.

The focused regression places distinct valid arbitrary-width sentinels in a
disposable tree. The real scanner excludes sentinels in the two negated trees,
but includes distinct sentinels in `ticket-regression`, `src/*.test.mjs` and
`docs/*.md`. It therefore catches a real policy gap without adding utility
strings to application sources or changing the production stylesheet.

### Runtime-dependent cases checked

| Source | What is dynamic | Emission finding |
| --- | --- | --- |
| `src/components/AppDialog.tsx:130` | Size/variant conditions choose complete literal classes | `sm:max-w-[820px]`, `sm:max-w-5xl`, `sm:max-w-2xl` all present |
| `src/components/ui/sidebar.tsx:610–635` | Inline `--skeleton-width` receives a computed percentage | Literal `max-w-[var(--skeleton-width)]` present; the runtime percentage is not a missing utility |
| `src/components/ui/select.tsx:87–92` | Popper condition and Radix-provided dimensions | Literal `h-[var(--radix-select-trigger-height)]` and `min-w-[var(--radix-select-trigger-width)]` present |
| `src/components/ui/chart.tsx:77–91` | Runtime chart identifier/color configuration generates a style block | This is a runtime CSS producer, not a missing static Tailwind class; configuration values were not evaluated |

Class fragments assembled from runtime values would not generate every possible
utility. A synthetic interpolation regression confirms that limitation. It is
not evidence that the current application contains that defect. Props/spreads,
third-party runtime DOM and conditional mounting were not exhaustively executed.

## Verification and evidence integrity

**14/14 focused tests passed**: six audit regressions and eight existing export
context regressions. They cover installed compiler source directives, actual
scanner exclusions and inclusions, divergence from the exporter, nested/escaped
selector matching, utility-layer isolation, and representative runtime literals.

The build audit captures CSS immediately after Tailwind's transform and before
Vite's CSS-to-JavaScript processing, extracts the generated utility layer, and
compares class tokens with the final emitted utility layer. Comparing serialized
selectors alone is insufficient for nested group/peer variants; checking all
authored CSS could falsely credit an authored rule for a missing utility.
Noncompilable scanner tokens are not classified as missing utilities.
The runner fails if a compilable candidate is absent from either utility layer.

Sanitized fingerprints of the audited inputs/output:

| Item | SHA-256 |
| --- | --- |
| `src/index.css` | `a24f7eb21d1dfdada84fe29284c8eefc7bb66032e8ffc0dfb8bc4071f45e5c5a` |
| `vite.config.ts` | `65f4d67c59c2f6f9d053186cddb3417bec0f4dbb1776b4620f05c922cd5f923a` |
| `scripts/export-styling.mjs` | `36289effdf5992b7699a31c3e660d33bceb15c9c978eacb3684367a05869c77d` |
| Extracted generated utility layer | `d3d588057698b62559d57c9dd8b60f7593fd8bae7cb0833262455310b0464818` |
| Final `index-B4TXBFRL.css` (450,484 bytes; all browser CSS, not just utilities) | `582fced47973ed6a7c1a6af7ca4db02efaec4f8ce741d6c7f5bf41145eba0d89` |

Raw assets, the generated utility sheet, file/candidate ownership inventory and
build log remain ignored local audit outputs. This tracked report preserves the
sanitized findings without distributing generated styles as a replacement design
system. No authenticated screenshots, computed-style assertions, visual browser
checks, font loading, print checks or cross-role acceptance were performed.

## Deferred changes requiring separate authorization

- Narrow production scan inputs to exclude tests and documentation while proving
  that every legitimate first-party runtime class producer remains covered.
- Verify production-built conditional overlays and runtime-variable controls with
  synthetic data after any scan-policy change, including portals and lazy imports.

Neither remediation is silently included in this read-only audit.
