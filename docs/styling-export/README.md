# ClinicFlow / DigiQ complete styling handoff

This is a **source snapshot, not a redesign**. No application CSS, component behavior, tokens, dependencies, settings or delivery configuration were changed.

## Start here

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

## Why CSS alone is insufficient

Tailwind generates utilities from source classes. Radix state attributes, ARIA, component markup, inline style objects, conditional variants, portal placement, inherited variables and third-party runtime styling determine the result too. Browser native control chrome and externally loaded font responses are not in a local CSS file.

This snapshot therefore includes sanitized presentation context, not entire application/backend modules. It never resolves source expressions against live values. Missing content, handlers, link destinations, QR payloads and spread props are intentional. A component can accept additional runtime class/style/state props not recoverable from static inspection.

## Scope and limits

All nonignored first-party CSS under the product source is retained, even if not reached from the browser entry. Tests, temporary bundles, fixture styles, stale build outputs, dependency trees and separate deck/canvas products are excluded from authoritative source and listed where discovered.

Browser, email and print/PDF are distinct presentation contexts: read `SECTIONS.md`. Supporting licensed Tailwind/animation CSS is explicitly third-party and never merged into the first-party combined reference.

Static source evidence is **not** a rendered audit. No single loaded page can establish all roles, routes, interaction states or responsive rules. No browser screenshots, customer records, saved configuration, environment values or sessions were collected. No build output or hosted environment was changed.

## Reproduce and verify

Run `node scripts/export-styling.mjs` from the repository root with the existing workspace dependencies installed. The exporter refuses to overwrite an existing snapshot; move an earlier delivery aside before making a new one. Output goes only to the ignored `generated-artifacts/clinicflow-styling/` directory, apart from the tracked verification summary.

The delivery directory contains the ZIP, its SHA-256/CRC/content-equality report, and the unpacked snapshot. The ZIP expands into a single `clinicflow-styling/` folder; original source paths are nested under `sources/` or `context/`.

Before requesting implementation, provide reference screenshots or expected layouts and priorities. This export does **not** claim the user's desired final appearance has already been fully specified.
