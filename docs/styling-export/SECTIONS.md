# Separate presentation sections

## 1. Browser UI

Authoritative CSS lives in `sources/artifacts/clinicflow/src/`, preserving every original stylesheet path, including global/base/reset mappings, tokens, controls, staff and patient/public/auth layouts, route-specific selectors, responsive rules, motion and browser print rules.

`context/artifacts/clinicflow/src/` holds sanitized component excerpts and original source locations: every JSX tag's styling/state attributes and ancestor chain, class/variant expressions, inline style objects, computed geometry and import references. Shared controls in `components/ui/` are retained even when not statically reached from main.tsx.

Original sources—not the flattened reference—are the patch targets. `indexes/controls.json` maps native and shared controls across routes. A field of a given type receiving a generic rule is not equivalent to having a tailored implementation for every state.

### Element coverage and honest gaps

- Buttons/links: global and `.button` rules, shared Button variants, navigation/menu links, focus/hover/active/disabled, and `.text-link:visited`.
- Inputs: semantic text/email/password/number/tel/url/search/date/time/datetime-local sizing in `compact-ui.css:21–35`; phone/password compound structures and action targets remain independent.
- Textareas and selects: semantic textarea and single/multiple native select rules; searchable select/multiselect plus Radix Select/command utility definitions.
- Checkbox/radio/switch: native accent controls, status/day switches, Radix definitions and checked/unchecked states. No explicit indeterminate styling was discovered in this snapshot; a primitive accepting indeterminate does not establish a styled mixed-state implementation.
- Range/slider: native `.registration-session input[type="range"]` in `clinic-settings.css:19`, plus retained Radix Slider utility source. Range is excluded from generic single-line sizing.
- Date/time: native input selectors plus date/time picker control and calendar state classes. Native picker indicators/OS popups are not completely controlled by app CSS.
- File controls: generic `input[type=file]`, utility `file:` variants, QR upload and document/image selection context. Browser file button chrome may still vary.
- OTP: native `autocomplete=one-time-code` handling and retained InputOTP slot/caret states; do not conflate either with the email OTP layout.
- Labels/fieldsets: FormField, FormSection/FormDisclosure, grouped editor forms, optional markers, read-only outputs, required labels and conditional/disabled fieldsets. An optional marker does not mean a native `:optional` selector exists.
- Validation/errors: field/help/error/summary classes and ARIA-invalid focus treatment. Native valid/invalid/required/optional/autofill are separately enumerated; lack of explicit selectors is a gap, not permission to invent them.
- Tables, menus, tabs, dialogs/drawers and tooltips: original CSS plus all shared primitive utility definitions, state attributes, portal context, truncation/reveal and responsive source. Retained definitions are not a guarantee of route usage.

Complete selectors, inline expressions and state evidence are searchable; the readable summaries intentionally cap examples, never the source export or JSON index.

## 2. Same-product public server-rendered presentation

`lib/public-pages/src/render.ts` injects public metadata and an optional root fallback containing main/h1/p structure before React replaces it. Its sanitized tag structure/import context is included without identities, lookup execution or metadata values.

There is no separate stylesheet in that renderer to merge into browser defaults. Vite's HTML shell references the product stylesheet pipeline and external font links. Server middleware and build config determine injection/loading, not a standalone alternate theme. Shared libraries were searched for presentation sources; API/schema/database code is not copied merely because it is in a shared package.

The original frontend build-server script is bundled under `sources/artifacts/clinicflow/build-server.mjs`. Production entry and public middleware imports are separately available as `context/artifacts/clinicflow/server.ts.imports.md`, `context/lib/public-pages/src/server.ts.imports.md` and `context/lib/public-pages/src/index.ts.imports.md`. These identify integration dependencies without exporting request handlers or executing them.

## 3. Email only — never browser defaults

Sanitized presentation context is under:

- `context/artifacts/api-server/src/lib/email-presentation.ts.md`: shell, support action, safe-link button/card, visit summary, OTP cells, table layout, branding and footer.
- `.../notification-email-presentation.ts.md`: notification-to-email presentation fragments.
- `.../email-template.ts.md`: custom template email wrapper.
- `.../email-preview.ts.md`: unavailable-logo preview fallback.

HTML tag structure and **all inline style attributes** are retained from these templates. Body wording, destinations, recipients, codes, logo values and interpolated records are omitted or left as unevaluated source identifiers; no email rendering or sends occurred.

Inline color `${ink}` resolves to the captured source color constant, not a secret. Email typography uses its own Arial/Helvetica stack and table presentation; it does not inherit browser Inter/global tokens. CSS for the browser's template editor remains in the browser section (`email-templates.css`, `communication.css`, `notification-page.css`), not the email output section.

## 4. Ticket, print and PDF — separate document context

- `components/tickets/visit-ticket.css`: complete on-screen ticket CSS, including any print predicates.
- `context/.../VisitTicket.tsx.md`: ticket markup/classes/styles and print generator presentation tags.
- `indexes/embedded-styles.json`: verbatim source `<style>` body in ticketHtml, including its unevaluated `ticketCssVarString()` interpolation, `@page` and print rules. This is source text, not evaluated HTML.
- `context/.../ticket-model.ts.tokens.ts.txt`: exact token/theme prefix and CSS-variable conversion only; the private content model is not exported.
- `context/.../ticket-pdf.ts.md`: iframe sizing/hiding, canvas/raster presentation dependencies and inline mutations.
- `context/.../appointments/BulkAppointments.tsx.md`: batch ticket wrapper, logo and failure-section presentation.
- `indexes/embedded-styles.json` also includes the separate booking QR-sheet stylesheet from `AdminListing.tsx:93`, with print predicates. It is not browser default CSS.

TicketHtml is a separate document, not an extension of the workspace cascade. On-screen `.appt-ticket` screen overrides in `uniformity.css` are not automatically part of a downloaded PDF. Ticket variables, page sizing, QR geometry, print padding, iframe dimensions, html2canvas scale and jsPDF placement require output-specific review.

Runtime appointment data, QR images/values, live-ticket URLs and personal records are not exported. Different paper formats and browser print engines remain unverified in this source-only handoff.
