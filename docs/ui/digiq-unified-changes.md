# DigiQ styling — changed-source inventory

Paths below are relative to `artifacts/clinicflow/` unless noted. This inventory distinguishes changed sources from the broader imported-owner catalog, which includes owners that correctly inherit the foundation without requiring an edit.

## Foundation

- `src/index.css`: canonical palette, exact compatibility HSL values, Inter hierarchy, spacing/radii/shadows, solid action states, semantic badges, shell geometry, focus and reduced-motion rules.
- `src/compact-ui.css`: shared control geometry, semantic feedback, switch/check/radio/OTP states, focus-invalid and read-only/disabled distinctions.
- `src/compact-workspace.css`: compact fallbacks, removal of conflicting shell/dialog rules, shared-button fallback exclusion.
- `src/form-standard.css`: form composition retained; scoped parallel palette and competing dialog geometry retired.

## Existing specialized CSS owners

All entries here have the prefix `src/components/`:

| Area | Changed files |
|---|---|
| Registration, public and settings | `ClinicRegistrationAccount.css`, `clinic-registration.css`, `clinic-display.css`, `clinic-settings.css`, `guest-booking.css`, `doctor-editor.css`, `patient-information.css` |
| Listings, controls and help | `admin-listing.css`, `clinic-listing-toolbar.css`, `compact-listing.css`, `date-time-picker.css`, `help-tip.css`, `listing-view-controls.css`, `live-search.css`, `overflow-text.css`, `responsive-action-group.css`, `shared-feedback.css`, `tab-presentation.css` |
| Shell and compositions | `uniformity.css`, `workspace-branch.css`, `workspace-consolidation.css`, `workspace-search.css`, `workspace-surfaces.css` |
| Communication and preview framing | `communication-usage.css`, `communication.css`, `email-templates.css`, `integration-settings.css`, `notification-page.css`, `notification-settings.css` |
| Dialog, appointments and booking | `app-dialog.css`, `appointments/booking-tab.css`, `appointments/details-tab.css`, `appointments/ticket-email-dialog.css`, `appointments/visit-range.css`, `booking/booking-visit.css` |
| Queue, reports, schedules and browser tickets | `queue/queue-workspace.css`, `reports/reports.css`, `schedule/compact-day.css`, `weekly-day-rows.css`, `tickets/live-ticket.css`, `tickets/visit-ticket.css` |

These are existing styling owners, not a new application-wide override file. The central addendum identifies the corrections and retired declarations. Screen-ticket rules are isolated from generated documents.

## TSX presentation changes

All entries here have the prefix `src/`:

- `CheckIn.tsx`, `pages/not-found.tsx`
- `components/AppDialog.tsx`
- `components/ClinicRegistrationHours.tsx`
- `components/EmailHtmlPreview.tsx`
- `components/ListingControls.tsx`
- `components/ReportChart.tsx`, `components/ReportTrends.tsx`, `components/reports/ReportTrendPanel.tsx`
- `components/RowMenu.tsx`
- `components/SearchableMultiSelect.tsx`, `components/SearchableSelect.tsx`, `components/SuggestionInput.tsx`
- `components/error-boundary.tsx`

Changes are class names, inline presentation, chart presentation props and animation settings. The existing component APIs, handlers, queries and mutation paths are retained.

## Existing shared primitive owners

All entries have the prefix `src/components/ui/`:

`button.tsx`, `calendar.tsx`, `card.tsx`, `checkbox.tsx`, `command.tsx`, `context-menu.tsx`, `dialog.tsx`, `dropdown-menu.tsx`, `field.tsx`, `input-group.tsx`, `input-otp.tsx`, `input.tsx`, `label.tsx`, `menubar.tsx`, `navigation-menu.tsx`, `radio-group.tsx`, `select.tsx`, `sidebar.tsx`, `skeleton.tsx`, `slider.tsx`, `switch.tsx`, `textarea.tsx`, `toast.tsx`, `toggle.tsx`, `tooltip.tsx`.

Some pre-existing primitives are not currently reached by a production route; token-alignment changes in those files do not imply they were newly introduced into the application. In particular, the unused sheet/sidebar template is not the production workspace navigation.

## Verification-only changes

- `src/components/ui/build-render.test.mjs`: asserts the new label treatment while retaining association and text assertions.
- `workspace-regression/CompactUiFixture.tsx`: opt-in `unified=1` presentation specimen; the original fixture remains the default.
- `workspace-regression/UnifiedStateFixture.tsx`: actual shared buttons, selected-disabled primitives, real OTP input, calendar and dialog specimens with fictional state and no mutations.
- `workspace-regression/tests/unified-specification.spec.ts`: exact values, pressed/focus states, requested breakpoint boundaries, OTP paste and combined states; short-height dialog geometry and focus return.
- `workspace-regression/tests/app-wide-fixture.ts`, `workspace-regression/tests/form-presentation.spec.ts`: missing read-only fixture contracts for queue lists and profile-field definitions.
- `workspace-regression/tests/compact-ui.spec.ts`: error-border assertion updated from the prior palette to the specified `#EF4444`; other assertions retained.
- `ticket-regression/tests/appointment-details.spec.ts`: the exact selected-tab tint and inactive-text expectations now match v2 `#E8EEFC` / `#475569`; keyboard, cross-owner equality and heading/icon geometry assertions remain intact.
- Repository root `scripts/digiq-ui-contract.test.mjs`: exact tokens, contrast, HSL equivalence, excluded-output hashes, verification-code and invalid-channel guards.

## Documentation and project context

Repository-root files:

- `docs/ui/digiq-unified-addendum.md`
- `docs/ui/digiq-unified-mapping.md`
- `docs/ui/digiq-unified-inventory.md`
- `docs/ui/digiq-unified-coverage.md`
- `docs/ui/digiq-unified-verification.md`
- `docs/ui/digiq-unified-changes.md`
- `docs/ui/surface-inventory.json`
- `.agents/memory/digiq-standardization-decisions.md`: the user-approved v2.0/v2.1 authority supersedes the older visual reference, not existing business/workflow constraints.

Asset-library metadata may be updated automatically by the environment; it is not a new design or a modification to the logo asset. Generated browser evidence, PDF test output, build output and temporary baseline copies are excluded from Git.

## Explicitly unchanged boundaries

No API-server, database/schema, provider configuration, authentication/authorization, navigation definition, email body, ticket content model, self-contained ticket print HTML or PDF/export generator is part of the styling edit. No framework migration, new theme or separate design-system artifact was introduced.
