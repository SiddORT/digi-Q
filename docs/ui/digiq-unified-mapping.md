# DigiQ Unified UI — Source Ownership & Mapping (Task #448)

## 1. Runtime cascade (verified from imports)
`main.tsx` → `index.css` (Google Inter, tailwindcss, `compact-workspace.css`, `components/compact-listing.css`, `components/uniformity.css`, then base `:root`, components layer, final `@layer components` v2.1 owner block, `@media screen` workspace block) → `form-standard.css` (structure) → `compact-ui.css` (semantic sizing/state owner, unlayered → wins over layered rules). Component CSS is imported lazily by its TSX owner (list below) and portals (`.app-dialog`, `.dq-popover`, `.row-menu-portal`, sonner toasts) consume `:root` tokens because they render under `body`.

## 2. Family → spec → owner
| Family | Spec | Owner file(s) | Status |
|---|---|---|---|
| Tokens | v2 §2–7, §11; v2.1 §2,§17 | index.css :root | Updated |
| Semantic feedback (alerts, notices, toasts, inline errors) | v2.1 §4, §9 | compact-ui.css :root + rules 160–195 | Updated |
| Buttons (primary/secondary/destructive/disabled/pressed) | v2.1 §3.1 | index.css existing control block; ui/button.tsx via canonical colour tokens | Updated; no new blanket override layer |
| Text/email/phone/search/select/textarea | v2 §8, v2.1 §3.2 | compact-ui.css (geometry), index.css (colour/states) | Updated (boundary C-02) |
| Checkbox/radio/switch | v2.1 §3.2 | compact-ui.css | 18px, primary accent, distinct selected-disabled |
| Range sliders | v2.1 §3 | clinic-settings.css `input[type=range]` accent `--dq-blue`, 44px target | Inherits token |
| Links | v2 §2 | `.text-link` → `--dq-blue` | Inherits token |
| Phone composite | v2.1 §10 | PhoneInput.tsx + compact-ui `.phone-input` | Inherits tokens; selector width not changed |
| Date range / date-time | v2.1 §6,§10 | DateRangeInput.tsx, date-time-picker.css | Tokenised; disabled cells use disabled tokens |
| OTP / verification | v2.1 §10 | VerificationCodeInput.tsx (single input), StaffContactVerification.tsx | Unchanged behaviour (C-06) |
| Shell sidebar/topbar | v2.1 §5 | WorkspaceShell/WorkspaceNav + index.css, compact-listing.css (collapsed) | 240/72/64 via tokens |
| Dialogs/drawers | v2.1 §13 | AppDialog.tsx + app-dialog.css | Default 560, medium 720, wide 800, drawer 480/mobile 420, body 20, radius 12; superseded width/padding/height rules retired (C-23–27) |
| Tables/pagination | v2.1 §13 | uniformity.css, ui/table.css, compact-listing.css | th/td 10/12 padding, 14/13 type, tokens |
| Tabs | v2 §8 | tab-presentation.css | Literal blues tokenised |
| Calendar | v2.1 §6 | AppointmentCalendar.tsx + visit-range.css | today/selected/combined (C-05) |
| Queue / display | v2.1 §7 | SessionQueue.tsx + queue-workspace.css; ClinicDisplay + clinic-display.css | Tokenised; display geometry unchanged |
| Live/print tickets | v2.1 §1,§7 | VisitTicket.tsx + visit-ticket.css (`--vt-*`) | Screen block tokenised; print/export `--vt-*` isolated |
| Charts | v2.1 §8 | ReportChart.tsx, ReportTrends.tsx, reports/ReportTrendPanel.tsx | Distinct outcome series; consistent current/previous comparison; no JS entrance animation (C-22) |
| Media / logo / QR | v2.1 §11 | BrandLogo, `.qr-card img`, `.patient-scan-video` | Logo untouched; QR not cropped |
| Auth / onboarding / public | v2.1 §12 | AuthShell.tsx, PublicHeader(.css), clinic-registration.css, ClinicRegistrationAccount.css | Tokenised; hero greens → primary tint |

## 3. Business status → semantic mapping (labels unchanged)
| Status label (existing) | Semantic | Tokens |
|---|---|---|
| Completed, Active, Verified | success | `--feedback-success-*` |
| Booked, Called Next, In Consultation | info | `--feedback-info-*` (`booked`, `called`, `inConsultation`) |
| Waiting, Checked In, Expiring | warning | `--feedback-warning-*` |
| Cancelled, No-show, Failed, Expired | error | `--feedback-error-*` |
| Inactive, Skipped, Draft | neutral | `--feedback-neutral-*` |
Applied through the existing badge/feedback owners where the state is represented; labels and shape remain additional cues. Bare configuration-readiness badges and operational delivery-log text remain neutral: "settings complete" or "Submitted" is not confirmed verification or delivery success. Trend colour follows metric meaning (rising cancellations/no-shows = adverse), never direction alone.

## 4. Changed files
For the complete final file inventory, see [digiq-unified-changes.md](digiq-unified-changes.md). The list below describes the initial owner pass, not an exhaustive final diff.
- artifacts/clinicflow/src/index.css — token owner, button states, field/readonly/disabled, focus, shell, OTP, care-card gradient removed.
- src/compact-ui.css — semantic coordinates, error border, switch states.
- src/compact-workspace.css — retired sidebar override, line tokens, focus.
- src/form-standard.css — retired clinic-reference palette (R-01).
- src/components/shared-feedback.css, uniformity.css, app-dialog.css — destructive/error tokens, dialog radius.
- src/components/appointments/visit-range.css — calendar states.
- src/components/ReportChart.tsx, reports/ReportTrendPanel.tsx — chart series (presentation props only).
- Literal→token only: admin-listing.css, clinic-display.css, clinic-registration.css, clinic-settings.css, guest-booking.css, help-tip.css, overflow-text.css, queue/queue-workspace.css, tab-presentation.css, appointments/ticket-email-dialog.css.
- workspace-regression/tests/compact-ui.spec.ts — error border assertion → #EF4444.
- docs/ui/surface-inventory.json — regenerated by scripts/compact-ui-inventory.mjs.

## 5. Literal → token mapping rationale (recorded; no transformation tool retained)
1. Exact spec hex → canonical token (e.g. #2563EB→`--dq-blue`, #E8EEFC→`--surface-selected`, #F1F5F9→`--dq-section-bg`).
2. Otherwise classify by hue/saturation/lightness: neutral if S<22% or near-white; 0–15°/335–360° error; 15–55° warning; 55–170° success; 170–185° teal→primary/series; 185–255° primary; else series 3.
3. Then by property: text → `-fg` (dark) / `-icon`; borders → `-border` or `--dq-line`/`--dq-control-boundary` (sole identifier); backgrounds → `-bg` (pale), `--surface-hover`/`--surface-selected`/`--dq-section-bg` neutrals/tints.
4. Font sizes → nearest `--type-*`; display readouts keep `--type-display-*`. Radii → `--radius-xs/badge/control/card/dialog/pill`; shadows → S1/S2/S3 by blur.
5. Every result reviewed by hand; 22 pale tints initially read as neutral were re-assigned to semantic or selected tokens; hero, notices, switches, nav, status dots hand-mapped.
6. Never applied to: `visit-ticket.css` print geometry, `--vt-*`, QR generation colours, print/email string payloads.

## 6. Production TSX presentation (Task #448 third pass)
See digiq-unified-inventory.md §3. Handler logic untouched; only className/style/series colour values changed.
