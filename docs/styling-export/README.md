# ClinicFlow / DigiQ complete styling handoff

This is a **source snapshot, not a redesign**. No application CSS, component behavior, tokens, dependencies, settings or delivery configuration were changed.

## Start here

**Upload `clinicflow-complete-styling.zip`, not the repository's `docs/styling-export/` folder.** That tracked folder contains guides only; it is **not the standalone export**. The complete delivery is generated at `generated-artifacts/clinicflow-styling/` (repository-relative, deliberately ignored by Git and deployment). The paths below are relative to the ZIP's extracted `clinicflow-styling/` folder, or the equivalent generated `snapshot/` directory.

- `DELIVERY.md`: delivery mismatch findings, packaging contract, dependency audit and limitations.
- `INDEX.html`: self-contained, offline readable overview.
- `sources/`: complete first-party stylesheets, preserving their original application paths. Nothing is pruned as apparently unused.
- `reference/COMBINED-VERBATIM-NOT-RUNTIME.css.txt`: all first-party stylesheet files with original boundaries and hashes, **in alphabetical inventory order, not runtime cascade order**. It is NOT an executable replacement stylesheet. It intentionally retains imports and build directives.
- `context/`: narrowly scoped JSX structure, class/variant expressions, inline styles, HTML tag presentation, geometry producers, imports, token helpers and declaration locations. Paths mirror original files, with explanatory suffixes.
- `CONTROL-INVENTORY.md`, `STATE-INVENTORY.md`: readable element/state summaries.
- `indexes/controls.json`, `indexes/states.json`: full, untruncated source references for those summaries.
- `indexes/selectors.json`: every parsed first-party CSS rule with declarations, original line numbers and enclosing at-rules.
- `indexes/at-rules.json`: imports, theme/source directives, layers, media/container/supports rules, print rules and animations.
- `CONTROL-STATES.md` and `indexes/pseudo-and-attribute-tokens.json`: implemented family states versus gaps, with a searchable structural/pseudo-element/attribute token index.
- `indexes/import-graph.json`: static and dynamic imports, local resolutions, package/font dependencies and disconnected-source labels.
- `indexes/markup-and-state.json`: JSX ancestry, class/style/state attributes and original locations.
- `indexes/style-and-class-expressions.json`: utility variants, class merging, inline/computed styles and geometry.
- `indexes/embedded-styles.json`: separate embedded stylesheet references, including printable ticket HTML. These are source fragments; interpolations are not evaluated.
- `indexes/important-declarations.json`, `indexes/repeated-selectors.json`: concrete cascade-review candidates, not a list of proven bugs.
- `indexes/dynamic-declaration-locations.json`: trace dynamic names back to original source definitions without exporting private records or whole backend code.
- `indexes/producer-line-reconciliation.json`: source markers for non-CSS styling and their extraction disposition.
- `indexes/package-versions.json`: declared and installed styling/rendering dependency versions; no unfiltered lockfile.
- `indexes/source-discovery.json`: enumerated source candidates, included CSS and explicit excluded stylesheet paths.
- `manifest.json`: snapshot ID, source commit, source/export hashes, scope and unresolved dependencies.
- `VERIFICATION.md`, `verification.json`: source reconciliation, byte equality, privacy limitations and unchanged-application checks.
- `CHECKSUMS.json`: SHA-256 inventory of **every** delivered file except the checksum inventory itself. The archive's independent SHA-256 is recorded beside the ZIP.

## Why CSS alone is insufficient

Tailwind generates utilities from source classes. Radix state attributes, ARIA, component markup, inline style objects, conditional variants, portal placement, inherited variables and third-party runtime styling determine the result too. Browser native control chrome and externally loaded font responses are not in a local CSS file.

This snapshot therefore includes sanitized presentation context, not entire application/backend modules. It never resolves source expressions against live values. Missing content, handlers, link destinations, QR payloads and spread props are intentional. A component can accept additional runtime class/style/state props not recoverable from static inspection.

## Scope and limits

All nonignored first-party CSS under the product source is retained, even if not reached from the browser entry. Tests, temporary bundles, fixture styles, stale build outputs, dependency trees and separate deck/canvas products are excluded from authoritative source and listed where discovered.

Browser, email and print/PDF are distinct presentation contexts: read `SECTIONS.md`. Supporting licensed Tailwind/animation CSS is explicitly third-party and never merged into the first-party combined reference.

Static source evidence is **not** a rendered audit. No single loaded page can establish all roles, routes, interaction states or responsive rules. No browser screenshots, customer records, saved configuration, environment values or sessions were collected. No build output or hosted environment was changed.

## Reproduce and verify

Run `node scripts/export-styling.mjs` from the repository root with the existing workspace dependencies, Node.js, Python 3 and Git installed. No app server, credentials or network access are required. The exporter builds in an isolated staging directory, checks a **fresh extraction**, then replaces the existing delivery. It preserves the previous complete delivery in an ignored sibling directory named `clinicflow-styling.previous-<timestamp>`. A generation/validation failure leaves the previous delivery untouched. A concurrent export is refused; only remove a leftover `.lock` directory after confirming no exporter is running. Output is ignored, apart from the tracked verification summary.

The delivery directory contains the ZIP, its SHA-256/CRC/content-equality report, the generating snapshot and a retained fresh extraction under `extracted/clinicflow-styling/`. The ZIP expands into a single `clinicflow-styling/` folder; original source paths are nested under `sources/` or `context/`.

To independently check an existing ZIP, run `python3 scripts/styling-delivery.py verify generated-artifacts/clinicflow-styling/clinicflow-complete-styling.zip --workspace .`. This extracts it into a new temporary directory and checks its contents and source freshness. Omit `--workspace .` when reviewing offline without the original repository; package integrity is checked, but freshness against today's sources cannot then be established. Compare the printed ZIP hash with the separately supplied report before reviewing. A checksum inventory detects corruption, not malicious coordinated replacement; it is not a digital signature.

Packaging regressions: `node --test scripts/styling-export-context.test.mjs scripts/styling-delivery-transaction.test.mjs` and `python3 scripts/styling-delivery.test.py`.

Before requesting implementation, provide reference screenshots or expected layouts and priorities. This export does **not** claim the user's desired final appearance has already been fully specified.
