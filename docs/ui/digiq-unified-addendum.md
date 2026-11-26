# DigiQ Unified UI — Central Addendum (Task #448)

Authority: user's v2.0 Unified Specification (foundation) + v2.1 Comprehensive Addendum (specialised rules, takes precedence). Boards are visual references only. This file records every bounded correction **before/with** its application. Nothing here adds functionality, data, actions or timestamps.

## 1. Single token owner (concrete names)
All values live in `artifacts/clinicflow/src/index.css` `@layer base :root` (shadcn HSL channels + DigiQ names). Semantic coordinates live in `compact-ui.css :root` (the pre-existing semantic owner). No other file may define colour/radius/size tokens; scoped re-bindings are retired (R-01).

| v2/v2.1 name | Project token | Value |
|---|---|---|
| --dq-primary | `--dq-blue`, `--primary` (221 83% 53%), `--ring` | #2563EB |
| --dq-primary-hover | `--dq-blue-strong` | #1D4ED8 |
| --dq-primary-pressed | `--dq-blue-pressed` | #1E40AF |
| primary disabled bg | `--dq-primary-disabled-bg` | #BFDBFE (text `--text-muted`) |
| --dq-primary-light | `--dq-primary-light` | #CBD5F7 |
| --dq-surface-tint / selected | `--surface-selected`, `--accent` | #E8EEFC |
| hover surface | `--surface-hover` | #F8FAFC |
| --dq-page-bg | `--dq-bg`, `--background` | #F8FAFC |
| --dq-section-bg / disabled bg | `--dq-section-bg`, `--dq-disabled-bg`, `--muted`, `--secondary` | #F1F5F9 |
| --dq-white | `--dq-surface`, `--card`, `--popover` | #FFFFFF |
| --dq-border | `--dq-line`, `--dq-line-soft`, `--border`, `--cw-line*` | #E2E8F0 |
| control boundary (C-02) | `--dq-control-boundary`, `--input` | #64748B |
| text primary / secondary / muted / disabled | `--ink`,`--foreground` / `--soft` / `--text-muted`,`--muted-foreground` / `--text-disabled` | #0F172A / #475569 / #64748B / #94A3B8 |
| --dq-error (base) | `--dq-error` | #EF4444 |
| destructive action | `--dq-destructive` / `-hover` / `-pressed`, `--destructive` (0 72% 51%) | #DC2626 / #B91C1C / #991B1B, white text |
| error text | `--danger`, `--feedback-error-fg` | #B91C1C |
| semantic success/warning/error/info/neutral | `--feedback-{success,warning,error,info,neutral}-{fg,bg,border,icon}` | v2.1 §4 exact |
| --ok / --warn (legacy aliases) | `--ok`, `--warn` | #166534 / #92400E |
| type H1/H2/H3/body/label/helper | `--type-page`/`--type-section`/`--type-card`/`--type-body`/`--type-label`/`--type-caption` | 30/24/18/14/13/12, headings 600 |
| radius xs/sm/md/lg/pill | `--radius-xs`/`--radius-badge`/`--radius-control`,`--radius-card`/`--radius-dialog`/`--radius-pill` | 4/6/8/12/999 |
| spacing | `--space-1..9` | 4/8/12/16/20/24/32/40/48 (`--space-5` restored to 20) |
| controls | `--control-sm`/`--control-md`/`--control-lg` | 32/40/44 |
| shadows S1/S2/S3 | `--shadow-card`/`--shadow-dropdown`/`--shadow-dialog` | v2 exact (rgba 15,23,42) |
| backdrop | `--dq-backdrop` | rgba(15,23,42,.48) |
| shell | `--sidebar-width`/`--sidebar-width-collapsed`/`--dq-topbar-height` | 240/72/64 |
| dialog | `--dq-dialog-width`/`--dq-dialog-width-wide` | 560/800 |
| dropdown | `--dq-dropdown-max-height` | 280px |
| motion | `--dq-transition-fast`/`--dq-transition-standard` | 140ms/180ms |
| table rows | `--dq-table-row`/`-compact`/`-comfortable` | 48/40/56 |
| chart series | `--dq-chart-1..6` | #2563EB #0F766E #7C3AED #D97706 #64748B #0891B2 |
| tooltip | `--overlay-bg`/`--overlay-ink` | #0F172A / #F8FAFC |

## 2. Bounded corrections (decided before application)
| ID | Decision | Reason / measured contrast | Affected |
|---|---|---|---|
| C-01 | Destructive buttons #DC2626 → hover #B91C1C → pressed #991B1B, white text (overrides v2.1 §3.1 #EF4444 default). #EF4444 stays the base error token (field borders). | White on #EF4444 = 3.76:1 fails 4.5:1; #DC2626 4.83:1, #B91C1C 6.47:1, #991B1B 8.31:1. | `.button.danger-solid`, `.app-discard-danger`, ConfirmDialog consumers, shadcn `destructive` variant (via `--destructive`). |
| C-02 | Control boundary #64748B where the border is the sole identifier (text/select/textarea fields, OTP cells, switch-off track, checkbox via native). Dividers/cards keep #E2E8F0. | #E2E8F0 on #FFFFFF = 1.23:1 fails WCAG 1.4.11. #64748B = 4.76:1 on #FFFFFF, 4.55:1 on #F8FAFC, 4.34:1 on #F1F5F9. | `--input`, base `input,select,textarea`, `.otp-slot`, `button.dq-switch[data-state=unchecked]`. |
| C-03 | Read-only fields: #F8FAFC bg, #E2E8F0 border, #475569 text, still focusable/selectable; disabled: #F1F5F9 / #E2E8F0 / #94A3B8. Distinct selectors (`[readonly]` vs `:disabled`). | v2.1 §3 read-only ≠ disabled. | index.css control block. |
| C-04 | Focus = 2px #2563EB outline, 2px offset (previously cyan #0E8FB3/#12a4cc, plus 3px glow). Focused-invalid keeps #EF4444 border + blue outline. | Two cues, never colour-only. #2563EB on white 5.17:1. | index.css, compact-workspace.css, compact-ui.css. |
| C-05 | Calendar today = 2px primary ring, normal weight; selected = #2563EB fill, white text; today+selected = fill + 2px white inset + 2px primary outer ring. | Keeps both cues distinct (v2.1 §6). White on #2563EB 5.17:1. | visit-range.css `.appt-cal-day`. |
| C-06 | OTP: `VerificationCodeInput` already renders ONE accessible `<input>` (`autocomplete=one-time-code`, length from prop, paste native). Kept as-is on all widths (v2.1 §10 permits single input). Legacy `.otp-slot` styling (shadcn input-otp, currently unused) aligned to 44×48 / 8px / 16px-600. | No segmented cells → no overflow at 320px; length/paste unchanged. | index.css `.otp-*`. |
| C-07 | Secondary button = white / #0F172A / #E2E8F0 per v2.1 (was blue-tint). Outline intent stays expressed by `.text-link`/existing classes; no new variant class added. | Spec authority. | `.button.secondary`. |
| C-08 | Chart series use `--dq-chart-*` only: Completed=1, Absent=4, Cancelled=3, Other=5; trend line=1, comparison=5. No charts added. Trend colour unchanged where it encodes metric meaning (text labels already present). | v2.1 §8 palette; avoid all-primary. | ReportChart.tsx, ReportTrendPanel.tsx. |
| C-09 | Dark queue display / provider banner surfaces keep a dark background, now `--navy` = #0F172A (no second blue). | Distance readability (v2.1 §7 display mode); white on #0F172A 17.85:1. | clinic-display.css, index.css `.queue-display`, `.provider-banner`. |
| C-10 | Logo: `BrandLogo` image untouched, `object-fit:contain`, no recolour. Solid buttons only (care-card gradient removed → `--surface-selected`). | v2.1 §11. | index.css. |
| C-11 | Shared primitive field labels use 13px/600 and disabled `#94A3B8` rather than opacity. | v2 field-label hierarchy and v2.1 disabled foreground; opacity would create surface-dependent colours. The render regression is updated to assert the new token class, not an obsolete opacity. | `ui/label.tsx`, `ui/build-render.test.mjs`. |
| C-19 | The existing shared primitive button carries `.dq-button`; compact workspace fallback sizing excludes that marker. | Rendered evidence showed the unlayered generic workspace rule changed standard buttons to 13px. Their existing variant owner must retain 14px standard / 13px compact, without another override layer. The mobile 44px minimum remains applicable. | `ui/button.tsx`, `compact-workspace.css`. |
| C-20 | Legacy browser CSS uses hex-token aliases, not unwrapped HSL channel tokens, for text, borders and focus. | A raw `var(--primary)`/`var(--muted)`/`var(--border)` is not a CSS colour because these compatibility variables contain channels only. Map focus to `--dq-blue`, secondary text to `--soft`, dividers to `--dq-line`. | communication, clinic-settings, email-templates and notification-page styles. |
| C-21 | Applied-filter chips wrap within the existing compact header: 8px gaps, item max-width 100%, shrinkable multi-line edit label and preserved remove target. | Rendered report headers placed off-screen chips in a local horizontal scroller. Wrapping exposes every current filter at all specified widths without hiding or adding information. | clinic-listing-toolbar.css; same owner across report/communication/listing headers. |
| C-22 | Outcome series: Visits blue `#2563EB`, Completed teal `#0F766E`, Cancelled purple `#7C3AED`, Absent amber `#D97706`, Other neutral `#64748B`. Report chart entrance animation is disabled; ordinary CSS transitions retain their global reduced-motion treatment. | Distinct series must not collapse Visits and Completed to the same colour. Recharts JavaScript animations do not obey CSS motion-duration rules, so static chart rendering guarantees reduced-motion support without altering data, controls or timing logic. | ReportChart, ReportTrends, ReportTrendPanel. |
| C-28 | Authentication text wraps within its existing columns and cards, including unbroken words at doubled text size; columns can shrink below their intrinsic text width. Auth cards use the 8px card radius. | The 320px text-only enlargement probe found 57px page overflow from intrinsic text sizing. Wrap rather than clip or hide text; keep the existing composition, content, logo and field order. | index.css existing authentication section. |
| C-29 | Appointment-tab regression colour expectations use exact v2 selected tint `#E8EEFC` and secondary text `#475569`, replacing the prior palette values `#E9F1FF` and `#56657D`. | The full configured ticket suite reached 168/171 passes; its three viewport cases still expected the old colours. Keep every state, keyboard, cross-owner, icon and table-heading assertion; update only the authorized colour targets. | ticket-regression/tests/appointment-details.spec.ts. |

## 3. Retired (superseded) declarations
- R-01 `form-standard.css` Clinic Group scoped palette re-binding (#1557BD, #CFDBED, 9px radii, custom ring) — parallel token set. Removed; layout rules kept.
- R-02 `shared-feedback.css` `.button.danger-solid` colours (#b3261e/#a2302a) — owner moved to index.css button-state block.
- R-03 Error field border `--feedback-error-fg` (#8f1f18) → `--dq-error` #EF4444. `workspace-regression/tests/compact-ui.spec.ts` visual assertion updated to rgb(239,68,68); behaviour assertions (height, 2px outline) unchanged.
- R-04 `compact-workspace.css` `.workspace{--sidebar-width:208px}`; index.css `.workspace .topbar{height:44px}`.
- R-05 Legacy hex literals replaced by tokens in 13 component CSS files (#1552b0, #0f3f8c, #172a4a, #56657d, #0d2350, #12a4cc, #eef4fb/#eef4fc, #dbe4f0/#e8eef7/#d7e2f0, #b3261e).

## 4. Isolation boundaries
- Print/download/export ticket: `ticket-pdf.ts` renders a self-contained iframe document from `ticket-model.ts` `--vt-*` (TICKET_THEME); `visit-ticket.css` is only imported by `VisitTicket.tsx`. Task #448 appends ONE `@media screen` block to visit-ticket.css (colour/radius/badge tokens only, no geometry, QR size, or `--vt-*` change), so print/export output is unchanged. `ticket-model.ts`, `ticket-pdf.ts`, `@media print` blocks, email bodies, jsPDF untouched.
- Browser live ticket (`live-ticket.css`, VisitTicket on screen, `.appt-ticket` QR now 160px) is in scope as presentation only.
- Dark theme: none exists; none added.

## 5. Resolution of earlier escalations
- U-01 hex literals: RESOLVED. 750 CSS declarations mapped by the recorded rationale in digiq-unified-mapping.md §5 (no tool retained in the application), followed by manual review (22 pale-tint misclassifications corrected; hero, notices, error-box, switch, status dots, nav hand-mapped). Remaining literals are only `#FFFFFF` text on solid primary/destructive/dark surfaces, the comment references, and token definitions in `:root`.
- U-02 radii: RESOLVED. All literal radii → `--radius-xs/badge/control/card/dialog/pill`. Only exception: `.hero-art` asymmetric 130/16/100/16 decorative composition (kept by brief).
- U-03 badges: RESOLVED (`.badge.*` → `--feedback-*`, neutral variant).
- U-04 hero: RESOLVED. Greens replaced by `--surface-selected` / `--dq-primary-light` / `--dq-blue` (care-center solid primary, white icon); composition and logo unchanged.
- U-05 nav: RESOLVED in owners (index.css `.wnav-link`, compact-ui.css nav block): 40px, 8/12 padding, 8 gap, 14/500, 18px icon, active `--surface-selected` + 3px `--dq-blue` inset indicator; duplicate overrides in index.css @media screen block and uniformity.css removed.
- U-06 notification timestamps/unread: NOT APPLICABLE (unsupported data; spec forbids adding data).
- U-07 selected-disabled: RESOLVED. Switch (`.status-switch`, `button.dq-switch`): on-disabled = `--text-disabled` track + white thumb; off-disabled = `--dq-disabled-bg` track + grey thumb. Disabled buttons/tabs/date cells use `--dq-disabled-bg` / `--text-disabled` instead of opacity.
- Status dots: booked `--dq-blue`, waiting warning, called `--feedback-info-icon` (square), in consultation `--feedback-info-fg`, completed success, cancelled error ring, no-show dashed neutral — shapes retained so colour is never the sole cue.

## 6. Production TSX (third pass)
Inline/utility presentation in production TSX tokenised (ReportTrends, ReportTrendPanel, ClinicRegistrationHours band, SearchableSelect/MultiSelect incl. selected-disabled and unchecked box without opacity, ListingControls, SuggestionInput, AppDialog, RowMenu, EmailHtmlPreview frame, CheckIn reticle, not-found, error-boundary, ui tooltip/skeleton). Tailwind shadow scale mapped in `@theme inline`. Unchanged by boundary: QR generation colours, print/email string payloads. Inventory: digiq-unified-inventory.md.

## 7. Corrections C-13 – C-18 (recorded before application, fourth pass)
| ID | Decision | Owner |
|---|---|---|
| C-13 | Public display: card/notice/book/icon-button surface = white `--dq-surface` (was `--surface-hover` alias), page = `--dq-bg`; `.cd-btn:disabled` = `--dq-disabled-bg`/`--text-disabled` (no opacity); focus = 2px `--dq-blue`, offset 2 (was 3px pale `--dq-primary-light`, 1.4:1 non-compliant). QR tile stays white `#FFFFFF` (scan quiet zone). Distance-readable display type unchanged (v2.1 §7 display mode). | clinic-display.css |
| C-14 | Spacing snapped to the v2 4px scale in browser CSS owners for gap/padding/margin: 5→4, 6/7→8, 9→8, 10/11→12, 13/14/15→16, 17/18/19→20 (ties up), 22/26→24, 30→32. Control heights: 30/34→32 (`--control-sm`), 36/38→40 (`--control-md`). Exempt: 1–3px optical/border compensation; table `th/td` 10px 12px (v2.1 table spec); ticket (`vt-`, print). | all component CSS (deterministic, value-only) |
| C-15 | Queue header actions = small button 32px, padding 0 12, gap 8, 13px; session chips 40px min, padding 4/12. | queue-workspace.css |
| C-16 | Reports: panel H2 → `--type-card` 18/600; preset buttons 32px; Recharts defaults mapped: grid `--dq-line` dashed, axis tick 12px `--text-muted`, axis line `--dq-line`, tooltip `--dq-surface`/`--dq-line`/`--radius-control`/`--shadow-dropdown`. | reports.css, ReportTrendPanel.tsx, ReportTrends.tsx, ReportChart.tsx |
| C-17 | ui/card.tsx radius explicit `--radius-card` 8 and `--shadow-card`. | ui/card.tsx |
| C-18 | ui/toast.tsx destructive: `--feedback-error-*` coordinates, focus 2px `--dq-blue`; description `--soft` (was opacity .9). | ui/toast.tsx |

## 8. Dialog family geometry C-23 – C-27 (recorded before application)
Single owner: `components/app-dialog.css`. `AppDialog.tsx` emits size classes only (no max-width utilities). Size API (`size: default|medium|wide`, `variant: drawer`) and all workflows unchanged.
| ID | Decision |
|---|---|
| C-23 | Default `width:min(560px, 100vw - 32px)`. Medium (existing explicit variant, `.app-dialog-medium`) `min(720px, 100vw - 32px)` — the v2.1 §13 "max 720" ceiling for form dialogs needing two columns. Wide `min(800px, 100vw - 48px)`. All: `max-height: 100dvh - 48px`, radius `--radius-dialog` 12, surface `--dq-surface`, border `--dq-line`, `--shadow-dialog`; overlay `--dq-backdrop`. |
| C-24 | Header min 56px (16px 24px, 56px right reserve for 44px close); body padding 20px; action footer (host and sticky in-body footers) min 64px, 12px 20px (40px buttons + 24px), independent scroll track kept (`.app-dialog-actions-host` max 50dvh). |
| C-25 | Drawer `width:480px; max-width:min(560px,100vw)`; below 640px `width:min(100vw,420px)`; full height, left-edge radius 12. |
| C-26 | Bounded exceptions: (a) embedded discard confirmation stays max 380px (concise nested confirmation inside an open dialog), shadow `--shadow-dialog`, scrim `--dq-backdrop`; (b) short viewports: max-height rule already caps at 100dvh-48 and body scrolls, no further exception; (c) mobile: the former full-viewport bottom-sheet and full-screen wide dialog are retired in favour of the spec `100vw - 32px` inset (C-23). (d) Screen ticket dialog (`:has(.appt-ticket)`) uses the wide size (800 ≥ ticket card); the former 920px/24px override is retired; ticket interior rules untouched. |
| C-27 | `ui/dialog.tsx` primitive (production-reached only via AppDialog) uses the same 560 / 100vw-32 / 100dvh-48 / radius 12 / `--shadow-dialog` / `--dq-backdrop`. `ui/sheet.tsx` is not production-imported (only via unused `ui/sidebar.tsx`) — not changed. |
Retired as conflicting: AppDialog `sm:max-w-2xl|[820px]|5xl`, `bg-white border border-border shadow-xl`; compact-workspace.css `.app-dialog-wide` max-width 1040 and mobile full-screen; workspace-consolidation.css medium 820; uniformity.css `:has(.appt-ticket)` 920 / header-body paddings; index.css duplicate header/body/footer paddings and discard padding/shadow.
