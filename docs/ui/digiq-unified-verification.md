# DigiQ unified application styling — verification

## Scope and authority

Applied to the existing ClinicFlow/DigiQ web application, not a replacement application. The supplied v2.0 document governs the foundation; v2.1 governs specialized cases. Both outrank the supporting boards. The complete approved logo, route structure, field order, validation, role permissions, API contracts, database, message delivery and export content are outside the visual change.

Companion records:

- [Central bounded corrections and exact values](digiq-unified-addendum.md)
- [Specification-to-owner and business-status mapping](digiq-unified-mapping.md)
- [Role, route and state coverage](digiq-unified-coverage.md)
- [Complete imported presentation-owner inventory](digiq-unified-inventory.md)
- [Changed-source inventory](digiq-unified-changes.md)
- [Machine-readable route and control inventory](surface-inventory.json)

The inventory contains **80 route patterns, 189 source surfaces and 1,601 controls, links and child surfaces**. These are source counts, not a claim that each was independently interacted with in a browser.

## Verification environments and privacy

- The real development frontend was restarted and reported ready without a compile error.
- Public landing and staff-login screenshots use the actual preview. The API service was intentionally not started for this visual task; those pages produced the same API 502 availability messages before and after. This is not a successful live-service connectivity test.
- Authenticated role-route and interactive checks use the existing isolated fixture applications with fictional users, clinics and visits and intercepted APIs. They do not establish hosted authentication, production role permissions or real-provider readiness.
- No patient records, private hosted ticket/QR payloads, credentials, live messages or production changes were used.
- Local browser screenshots, traces and generated PDF evidence are kept under ignored `generated-artifacts/ui-unification/`, not committed into application source.

## Safe before/after captures

| Surface | Viewport | Before | After |
|---|---|---|---|
| Actual public landing | 1280 × 720 | `generated-artifacts/ui-unification/before-public.jpg` | `generated-artifacts/ui-unification/after-public.jpg` |
| Actual staff sign-in | 320 × 720 | `generated-artifacts/ui-unification/before-auth-mobile.jpg` | `generated-artifacts/ui-unification/after-auth-mobile.jpg` |

Captures show the full logo, existing composition, stronger field boundaries and updated blue/neutral palette and hierarchy. The narrow sign-in page scrolls vertically; content was not removed to fit a screenshot. Generated captures are local evidence; this tracked record preserves their meaning and results independently of those ignored files.

## Source, build and behavior checks

| Check | Result |
|---|---|
| `pnpm --filter @workspace/clinicflow typecheck` | Passed |
| Production build with required `PORT=3000 BASE_PATH=/` | Passed; existing large-bundle and dependency pure-comment warnings |
| `node scripts/compact-ui-inventory.mjs --check` | Passed after regeneration |
| `scripts/digiq-ui-contract.test.mjs` | 7 passed: exact tokens, semantic coordinates, exact HSL/hex agreement, measured contrast, excluded-output hashes, OTP input contract and invalid bare-HSL channel guard |
| `components/ui/build-render.test.mjs` | 3 passed; label assertion updated to the specified 13px/600 and disabled foreground rather than old opacity |
| Selection-label, weekly-draft, directory, public-care, sole-option and auth-session behavior group | Final combined run: **90/90 passed** (80 behavior + 7 foundation + 3 primitive render checks) |
| Shared form, report, date/time, patient-QR and email-input group | 41 passed; two failures reproduced in the untouched baseline |
| Appointment component source/behavior group | 29 passed; eight failures also occurred against the untouched baseline |

The production build initially stopped because the shell did not define the mandatory non-secret `PORT`; it passed with the build configuration above. That configuration was not saved over service or deployment settings.

### Existing failures, not silently accepted changes

Two shared-component failures were reproduced against an isolated `git archive HEAD` source baseline:

1. `provider switch edits only the draft; save still requires the existing password dialog and revision` — existing render/stub assertion about the password confirmation.
2. `legacy page size is retained alongside the approved 25 option` — existing source assertion expects an older page-size expression.

Eight appointment-source assertions failed both changed and baseline source:

- `row menu and ticket header share one ordered action model`
- `booking tab: three tabs, merged consultation, drafts cleared on authorization loss, SMS fail-closed`
- `history distinguishes authorized loading, failure, missing data, genuine empty and recorded events`
- `row context removes only surrounding repetition and preserves hidden and standalone information`
- `report headers and assigned clinic sorting use supported server parameters`
- `status is a fixed readable column; token carries the booking reference tooltip`
- `remaining scope: weekly session Edit uses IconAction; report export keeps its label with icon and tooltip`
- `visit-contact.test.mjs` — existing remove-slot source-shape assertion

These checks were not weakened to claim a clean baseline. Their unrelated business/source-shape expectations are not corrected by a styling task.

## Rendered acceptance results

The single consolidated fictional-fixture acceptance pass was followed only by focused checks of corrected layouts, missing read-only fixture contracts and the previously unrun requested regressions. Passing scheduling, ticket and route cases were not repeatedly run.

| Suite / family | Final result |
|---|---|
| App-wide role/route catalog | **130 unique cases exercised** at 390/1024/1366px; initial missing mocks resolved; the affected reports/communication routes passed the final 10-case check at all three widths |
| Exact unified controls / combined states | **9/9 passed**, including all eight requested breakpoint boundaries and the button state test |
| Short-height default/wide/drawer geometry and focus recovery | **3/3 passed** at 320/768/1280 × 400; drawer rect rounding tolerance is 0.005px, not a relaxed visible-layout threshold |
| Existing compact controls | **9/9 passed**: field alignment, focused-invalid, read-only/disabled, menu/dialog/help behavior, multi-select, touch, reduced motion and CSS 200% reflow |
| Actual role profile form presentation | **10/10 across the pass**: four initial cases plus six corrected-fixture profile cases; unknown reads remain explicit failures, writes remain blocked |
| Availability editor | **76/76 passed** |
| Booking discovery | **92/93 passed**; remaining obsolete summary selector described below |
| Headers / pagination | **29/30 passed**; remaining obsolete template-header expectation described below |
| Saved selector names | **7/11 passed**; four obsolete queue expectations described below |
| Dropdown readiness | **11/12 passed**; remaining obsolete guest selector described below |
| Ticket PDF / browser / print / QR decoding | **35/35 passed**, including bulk completeness, patient/order/logo preservation and private fictional QR validation |
| Live ticket | **2/2 passed** |
| Email theme / independent preview | **3/3 passed**; embedded email content remains excluded from redesign |

The first configured completion run also passed queue contention, appointment movement, communication usage, appointment-detail compatibility, PostgreSQL migrations, live-ticket compatibility and completion code review. Its full `pnpm test:tickets` run reached **168/171**: three viewport cases still expected the prior selected-tab/secondary-text palette. Only those exact colour expectations were updated to the approved v2 values; all interaction, equality and geometry assertions remain. The focused rerun of all three corrected cases then passed **3/3** at 1366/820/390px. Completion validation reruns the full configured command; its final status is retained with the task's validation results.

Run evidence: `generated-artifacts/ui-unification/runs/` contains per-suite console logs, status, JSON results, screenshots and traces. Final relevant folders include `unified-final`, `final-dialogs2`, `compact-ui-final`, `appwide-dense-1`, `appwide-rest`, `appwide-mockfix`, `final-reports`, `final-profile2`, `final-avail`, `final-booking`, `final-headers`, `ticket-tickets` and `ticket-live-email`. Earlier failing evidence is retained rather than overwritten.

### Older browser-test expectations

These are **not passing cases**, and were not corrected by changing product workflows:

- Booking reschedule expects `data-testid="section-detail-summary"`; current and untouched-HEAD markup use `appointment-summary`. The `.appt-sum-refs` content still exists. Later assertions in that one case were not reached.
- The template-header test expects `list-header` or `.standard-page-header`; the unchanged production notification-template page uses `ns-heading-row`.
- Three selector tests expect saved queue scope to be restored from session storage, but the unchanged queue implementation intentionally has no retained scope. The fourth expects a patient "Your Appointment" selector that the unchanged current queue no longer renders.
- The guest-readiness test expects a "Clinic" dropdown, while the unchanged guest page renders clinic-search cards. The fixture's guest branch delegates to that page.

These classifications use unchanged production source and the exact failing selectors, **not a claim that an untouched-HEAD browser rerun passed**. The stale tests were left visible rather than weakened or used as a reason to reintroduce superseded workflows.

### Zoom, enlarged text and local scrolling

- Existing CSS `zoom:2` reflow checks passed. A separate **640 CSS-pixel viewport at DPR 2** verified 1280-physical-pixel zoom-equivalent reflow for the report and modal. Native browser page zoom was not directly driven.
- Text enlargement snapshots each text-bearing node's computed font size, then independently doubles it, avoiding compounded ancestor percentages. All enlarged nodes reached 2× their own starting size. Final standard-form 320px, report 390px and authentication 320px checks had **zero document-width overflow**.
- The initial enlarged-auth probe found 57px overflow. Scoped text wrapping and shrinkable authentication columns corrected it; the final fonts-ready probe measured zero overflow at 320px.
- The main agent visually inspected zoom-equivalent modal/report screenshots and enlarged authentication/form/report screenshots. Icon-button `scrollWidth` signals caused by SVG, screen-reader-only text and enlarged pseudo-element targets are not treated as visible text clipping.
- The report tab row intentionally scrolls locally. At 390px it measured scrollWidth 659px/clientWidth 358px; keyboard focus on the last tab scrolled it into view with its right edge at 371px. The report table exposes 10 focusable controls in its local scrolling region; each individual cell's automatic scroll-into-view was not separately demonstrated.
- The test-only compact specimen's demonstration toolbar can become very tall when all of its textual simulator buttons are doubled at 320px; content wraps instead of being hidden. Those simulator buttons are not production workflow controls.

No native operating-system text-size setting, physical-phone camera scan or live hosted authentication was exercised. These are explicit verification limits, not inferred passes.

## Excluded document boundary

The new contract hashes preserve the ticket model, PDF generator, appointment export route, confirmation-email content and the self-contained `ticketHtml` implementation. On-screen ticket CSS is scoped to screen media; generated print/email documents retain their own content and style sources. QR encoding colours and payload generation are unchanged. Email preview *framing* was standardized; the embedded message body was not restyled.

## Findings corrected during verification

- The existing unlayered compact-workspace fallback overrode shared primitive buttons to 13px. The original fallback now excludes the primitive's marker, leaving its existing standard/compact variants authoritative. No blanket correction layer was appended.
- Today-selected dates intentionally use a 2px white inset separator plus a 2px primary outer ring. The rendered test checks that actual ring rather than an unrelated browser-default outline width.
- Keyboard focus is checked after keyboard navigation, separately from mouse hover/pressed interaction. The button test uses real pointer-down/up for pressed colours.
- Old form-standard max-height rules were overriding the corrected modal owner at short heights. They were removed, not countered with another override.
- Applied report filters now wrap inside their existing header, exposing every filter without removing labels or actions.
- Raw compatibility HSL channels in legacy text/border/focus declarations were replaced with canonical hex aliases; a contract prevents their return.
- Report entrance animation is explicitly disabled because the chart library's JavaScript animation would not obey CSS reduced-motion rules.

## Limits

Physical-phone camera scanning, operating-system text-size settings, live-provider delivery and production authentication are not established by fixture checks. No production deployment occurred. Browser zoom, text enlargement, motion preferences and route/state coverage must be reported with the actual browser results below rather than inferred from the typecheck.
