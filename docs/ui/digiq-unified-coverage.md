# DigiQ Unified UI — Coverage Matrix (Task #448)

Source of routes: `artifacts/clinicflow/src/App.tsx` (verified). `scripts/compact-ui-inventory.mjs`: 80 route patterns, 189 source surfaces, 1601 controls (docs/ui/surface-inventory.json, regenerated).
Legend — Token: presentation mapped through the existing owner to v2/v2.1; Isolated: print/export/QR payload boundary. Full owner enumeration: [digiq-unified-inventory.md](digiq-unified-inventory.md). Rendered evidence and its limits are recorded in [digiq-unified-verification.md](digiq-unified-verification.md), separate from source coverage.

## Public / auth / onboarding
| Route | Owner | Status |
|---|---|---|
| / | App.tsx Home, PublicHeader | Token (hero primary-tint, composition kept) |
| /sign-in, /login, /demo-login | StaffLogin, DemoLogin, AuthShell | Token |
| /patient-login (OTP) | PatientLogin, VerificationCodeInput | Token; single OTP input (C-06) |
| /forgot-password, /reset-password, /set-password | PasswordFlows | Token |
| /register, /sign-up, /register-doctor | redirects / AuthShell | Token |
| /register-clinic | ClinicRegistration(+Wizard, Account, Hours) | Token |
| /onboarding | clinic.tsx Onboarding | Token |
| /scan-qr, /check-in | PatientScanner, CheckIn | Token; video/QR frames unchanged |
| /guest-booking, /book/:ref | GuestClinicFinder, PublicBooking, booking-visit.css | Token |
| /:clinicSlug(/:branchSlug) | PublicClinicPage | Token |
| /display/:ref | ClinicDisplay | Token, display geometry kept (C-09) |
| /live-ticket | LiveTicketPage, VisitTicket | Token on screen (`@media screen` block); print/export isolated (`--vt-*`) |
| 404 | App.tsx | Token |

## Role workspaces (Guard → Portal in clinic.tsx; shared WorkspaceShell/WorkspaceNav)
| Role | Pages | Status |
|---|---|---|
| Super Admin (admin) | dashboard, clinic(s), clinics/:id/:section, branches, users, staff, patients, masters, appointments, queue, reports, settings, audit, qrs, book, availability, exceptions, profile, demo, templates, communication, permissions, integrations, system-users | Token |
| Clinic Admin (admin, minus masters/audit/demo/integrations/permissions/system-users/communication) | as above subset | Token |
| Doctor | dashboard, profile, clinics, branches, availability, exceptions, appointments, queue, patients, qrs, book, users, settings | Token |
| Receptionist | dashboard, appointments, queue, patients, book, qrs, availability, exceptions, profile, settings | Token |
| Patient | dashboard, book, appointments, queue, profile, settings | Token |
Role permissions, nav entries and Guard redirects unchanged.

## State coverage (source-level)
| State | Implemented in | Notes |
|---|---|---|
| hover / pressed / disabled / loading (buttons) | index.css existing control block and ui/button.tsx | loading keeps dimensions (LoadingButton unchanged); standard, compact and destructive hover/pressed/focus verified |
| focus / focused-invalid | index.css, compact-ui.css | 2px #2563EB + #EF4444 border |
| read-only vs disabled | index.css, compact-ui.css | distinct (C-03); real native/composite fixture states checked |
| selected / selected-disabled | `.button[aria-pressed]`, calendar, switch | selected-disabled resolves to disabled tokens + retained selection (on: `--text-disabled` track + white thumb; off: `--dq-disabled-bg` track + grey thumb) |
| today / selected / today-selected | visit-range.css | C-05 |
| success only on confirmed evidence | no "valid" success styling added | unchanged |
| error / empty / skeleton | shared-feedback.css, compact-ui.css | semantic tokens |
| reduced motion | existing global and specialized `prefers-reduced-motion` owners; Recharts presentation props | CSS motion reduced; JS chart entrance animation disabled (C-22) |

## Rendered coverage
- All 130 role/route cases in the existing app-wide fixture catalog were exercised at 390, 1024 and 1366px. Missing read-only mocks were added; report-filter reflow defects were corrected and their affected routes rechecked.
- Exact shared-control and combined-state specimens cover 320/767/768/1023/1024/1279/1280/1440px. Existing compact-control checks additionally cover 390/768/1024/1366/1920px, focus-invalid, read-only, disabled, portal menus, help dismissal, touch and dialog focus recovery.
- Short-height standard/wide/drawer specimens use 400px-high viewports and the exact specified widths. Source-size coverage is distinct from clinical permission validation.
- Scheduling, booking, selector, dropdown, header, live-ticket, email-preview and PDF/print/QR regressions are listed with actual pass/fail counts in the verification report. Existing failures are not marked as passes.
- CSS 200% reflow, zoom-equivalent CSS viewport/DPR and per-node doubled-text checks are distinguished from native browser zoom. Physical-phone and native zoom limits remain explicit.

## Checks (static)
Typecheck and production build passed; inventory check passed. The final combined contract/behavior/primitive-render group passed 90/90. This is supporting evidence, not the basis for claiming rendered completion.
