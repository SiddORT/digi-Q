# Instructions for the external UI/CSS reviewer

**Required input: the full clinicflow-complete-styling.zip**, not the tracked documentation-only folder. Confirm the ZIP size/hash against the supplied delivery report; after extraction, sources, context, indexes, reference, supporting-third-party, manifest and checksums must be present. See `DELIVERY.md` for the exact boundary and integrity-check commands in `README.md`.

Please assess the supplied ClinicFlow/DigiQ styling snapshot and return recommendations first. **This is not permission to redesign or rewrite the application.** The expected final visual design is not fully specified: request reference screenshots, desired layouts, affected roles, viewport sizes and priorities before choosing new visual values.

## Preferred approach

1. Fix shared/global causes first: tokens, base/reset interactions, semantic control families, shared form layout and shared components.
2. Keep exceptions minimal and explicitly scoped to a route/component. Explain why a shared fix cannot work before adding another override.
3. Preserve every control's hover/active/focus-visible/disabled/error/read-only/loading behavior and relevant data/ARIA states. Identify missing coverage; do not silently invent states or interactions.
4. Account for layers, important rules, repeated selectors, utility generation, inline styles, portal DOM boundaries and conditional mounting. Do not use alphabetical combined-file order as runtime evidence.
5. Keep email HTML and ticket/print/PDF recommendations separate from browser defaults. Preserve private ticket content, QR geometry and scannability; changes to visual hierarchy must not alter security or message meaning.

## Return format

- Prioritized findings with original **path:line** evidence, affected element/state/roles/viewports and whether static or rendered.
- Small exact path-based diffs against original files, with rationale and any context dependencies.
- A list of files changed and intentionally unchanged, plus open questions and unresolved runtime assumptions.
- Regression checks appropriate to each patch; avoid generic “looks good” claims.

Do **not** replace the app with the flattened CSS reference, remove apparently unused selectors, deduplicate/refactor unrelated CSS, change tokens/dependencies, alter business logic/API/schema, change notification wording/settings, send messages, deploy, or import patches without separate approval.

## Required regression matrix for an approved patch

- Cross-role: Superadmin, Clinic Admin, doctor, receptionist/scoped staff and patient; public booking, auth and clinic pages.
- Responsive: phone/touch, tablet, desktop/laptop, short-height screens, long labels/values, 200% zoom and enlarged text.
- Controls: native and shared inputs, search/select/combobox, checkbox/radio/switch/range, date/time, file and OTP.
- States: default, hover, active, keyboard focus, focus-within, disabled, checked/indeterminate where supported, required/optional, valid/invalid where styled, placeholder/autofill, read-only, selected/open/expanded, loading/error.
- Accessibility: visible focus, contrast, hit targets, reduced motion, meaningful labels and error association; keyboard and touch dismissal/focus return for menus, dialogs, drawers and help.
- Cascade/output: lazy/conditional components, portalled content, theme consumers, fonts unavailable, print and ticket/PDF paper formats; email clients separately.
- Data safety: fictional or explicitly authorized screenshots only; no patient records, live QR payloads, private URLs, saved credentials or browser sessions.

Provide the reviewer the downloadable ZIP, this index and sanitized reference screenshots through your chosen channel. This task did not upload or send anything to an external service.
