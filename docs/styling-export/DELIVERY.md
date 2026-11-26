# Complete delivery, not the documentation folder

## What was confirmed

On 2026-11-24, before regenerating, the existing ZIP passed CRC inspection and contained 347 files: 57 under sources, 255 under context, 15 indexes, 8 supporting third-party files and 12 other files. All 325 manifest source hashes matched the available workspace sources. Its size was 1,387,641 bytes and SHA-256 was `eac0888f2e40ff7570ce259fd144d76217219b0f9d4c8387b55bbf86ddbbd5c7`.

The tracked guide directory is separate from the ignored generated delivery. The reviewer reported receiving seven Markdown files. We did not inspect that historical upload, cannot establish its contents or origin, and do not claim the original ZIP was incomplete. A guide-folder/full-delivery mismatch is plausible, not a proven historical cause. The prior delivery is retained when a fresh delivery replaces it.

## Which package to upload

Upload **clinicflow-complete-styling.zip** from the generated delivery directory, in full. Do not upload just the tracked documentation directory, a selection of Markdown files, or INDEX.html alone. Open the ZIP's `INDEX.html` after extraction; consult `manifest.json`, `CHECKSUMS.json`, `verification.json` and the full indexes for evidence. The current ZIP size, SHA-256, capture time, source commit and counts appear in the separately delivered DELIVERY-VERIFICATION.json and the tracked verification summary. These are capture facts, not a promise that a later checkout still matches.

The generated delivery contains `snapshot/`, the ZIP, a retained fresh extraction at `extracted/clinicflow-styling/` and DELIVERY-VERIFICATION.json. The report lives **beside** the archive because an archive cannot contain its own final hash. The ZIP contains one clinicflow-styling directory corresponding exactly to snapshot. Regeneration never mixes current sources with the previous snapshot.

## Dependency and scope audit

- All discovered in-scope first-party CSS remains verbatim, with selector declarations, at-rule/important/repetition indexes, original paths and original line numbers.
- Browser entry imports, retained primitives, shared public fallback presentation, email inline markup/CSS, ticket theme prefix, embedded print styles and geometry expressions remain separate review contexts. Whole backend modules and private content models are not included.
- Added the previously omitted frontend server-build script and **imports-only** production/public-middleware integration context. The Vite configuration was already present. Configuration is source text only: it is never loaded or evaluated, and environment values are never read.
- Added installed version evidence for QR generation, icon/carousel presentation and the server bundler. Manifests, the workspace catalog excerpt and supporting licensed Tailwind/animation CSS are retained. A missing installed package version is reported as null, never guessed. No full dependency tree or unfiltered lockfile is exported.
- Current authored stylesheet URLs/imports reference local CSS, Tailwind and Google Inter; there are no additional local image/font URL assets to copy from those stylesheets. Runtime logos, avatars, QR images and content URLs are deliberately excluded. Icon library source, font binaries/responses and library-injected styles are not bundled.
- Discovery records every scanned candidate, required presentation-context source, CSS inclusion, stylesheet exclusion and manifest export mapping. Candidate files without exported context are recorded with a disposition. A lexical producer marker is not itself evidence of a missing style: comments and type declarations can match it.

## Required package contract and references

The verifier requires nonempty sources, context, indexes, reference and supporting-third-party directories, all 15 documented indexes, guides, readable control/state inventories, manifest, overview, checksums and verification evidence. It reconciles manifest entries with delivered files and discovery, validates byte counts and hashes, and checks explicit internal bundle references after **fresh extraction**. Every file, including indexes and guides, is covered by CHECKSUMS.json.

Paths beginning sources/, context/, indexes/, reference/ or supporting-third-party/ in the guides refer to bundled material. Original application paths and path:line citations refer to the source repository; shortened paths containing ellipses are explanatory source references, not literal downloadable files. Commands, repository paths, scripts, node_modules paths, generated delivery paths and the adjacent verification report are external to the extracted bundle. Imports in retained source/excerpts preserve original module specifiers: they are review evidence, not executable bundle links. Local source targets can be found through the manifest/import graph; third-party, omitted nonpresentation and unresolved targets are not implied to be exported.

## Remaining static extraction limits

This is not a compilable application, generated Tailwind utility sheet, source-map bundle or computed-style export. Static parsing cannot establish runtime branch visibility, cascade winners, fonts actually loaded, portal DOM ancestry, browser native chrome, library-generated CSS, record-specific themes or measured positions. Source scans are bounded by repository ignore rules and explicit test/generated/separate-product exclusions.

The sanitized extractor is heuristic: named style definitions and selected geometry producers are retained, while arbitrary helper/control-flow dependencies are not copied wholesale. Dynamic identifiers have declaration locations, not evaluated values. Spread props, handlers, text/content, data lookups and destinations are omitted.

For future regenerations, source HTML extraction is bounded to TypeScript string/template-literal nodes. TypeScript's interpolation boundaries preserve nested templates, object literals, arrow functions, comments and comparison operators within style expressions. A quote-aware tag scanner retains allowed presentation attributes even when quoted values contain `>`; source-escaped quotes and backslashes are recognized without rewriting the excerpts. Nested HTML literals in body interpolations are inspected as source branches, not rendered branches. Literals within omitted attributes, HTML comments and raw-text bodies are not promoted into markup; embedded style bodies remain separate verbatim source excerpts. Original repository paths remain attached by the exporter, and tag/CSS spans refer to original source lines, including nested templates.

This is not a general HTML renderer or a runtime template interpreter. Concatenation across literals, dynamically assembled tag/attribute names, escape-encoded markup, helper-returned HTML and arbitrary control-flow dependencies are not reconstructed. Malformed tags fail closed within their literal; missing raw-text closing tags cannot consume a later literal or backend module. Dynamic attribute insertions are omitted, not inferred. The extractor does not evaluate personal values, import application modules, load records or resolve runtime/computed styles. Existing archives remain capture-time evidence until explicitly regenerated. No claim of exhaustive extraction of arbitrary runtime JavaScript styling is made. Unsupported dynamic relationships require a later authorized review, not invented replacement values.

No records, sessions, uploads, environments, database, browser, providers or external uploads were accessed. The credential-pattern scan is conservative, not proof that every possible sensitive string can be recognized. No replacement colors, sizes, tokens or other design values are proposed or approved by this handoff. No application CSS, behavior, configuration or data changed.
