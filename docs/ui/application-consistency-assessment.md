# B. DigiQ application-wide consistency assessment

This is the **assessment**, separate from [A. Clinic Group implementation](clinic-group-reference-implementation.md).
It does not authorize migration or redesign of the surfaces listed below.

## Evidence standard and boundaries

- The supplied `image_1795183833411.png` is the visual target for **A**, not a universal workflow template. The supplied stylesheet is an approximation.
- Source inspection establishes owners, dependencies and potential divergence, **not** rendered mismatch or role authorization. The generated [surface inventory](surface-inventory.json) records route patterns, conditional JSX and linked entrypoints; its counts include definitions and callers, not distinct runtime controls.
- Current rendered evidence for the changed modal and representative unchanged consumers is recorded in A's report. Historical [form coverage](form-presentation-coverage.md), [compact coverage](compact-ui-coverage.md), [tab coverage](tab-presentation-coverage.md) and [staff layout evidence](clinic-staff-layout-evidence.md) are previous observations, not a fresh all-app test.
- No production/UAT changes, real accounts, messages, owner transfers, database/API changes or ticket/print/PDF changes are included.
- Runtime claims must identify fictional intercepted fixtures versus authenticated sessions. A permitted role in the route table does not prove that every record/action is permitted for that role.

## Token and ownership map

The reference values are integrated through the existing semantic architecture for A, not a second `:root` theme. Consult A's report for the final opted-in selectors and measured dimensions.

| Reference intent | Existing semantic owner / baseline | Assessment |
|---|---|---|
| Primary `#1557BD`, hover `#10499F`, selected `#E7F0FF` | `index.css`: `--dq-blue` (`#1552B0`), `--teal`, HSL `--primary`; `--surface-hover` | These are not interchangeable aliases today. Scope the approved clinic variant; any global replacement needs separate approval and paired native/Radix/portal checks. |
| Page background `#F5F7FB` | `--dq-bg` (`#F3F7FC`), HSL `--background` | The modal surface is white. Its reference does not authorize changing every shell background. |
| Text `#14294B`, secondary `#536783`, muted `#718198` | `--ink`, `--soft`, `--foreground`, `--muted-foreground` | Reuse semantic roles; avoid copying a full token namespace into each screen. Preserve accessible feedback contrast. |
| White surface, pale-blue section strip `#E3EDFC`, border `#CFDBED`, focus `#4383DF` | `--dq-surface`, `--card`, `--border`, `--ring`; `form-standard.css` section structure | Icon section strip is a presentation variant. Workflow-specific cards and disclosures are not automatically equivalent. |
| 6/9/12px radii | `--radius-badge/control/card/dialog`: 6/8/12/16px | Local semantic overrides for A avoid silently changing unrelated dialogs. Portaled child selectors must explicitly receive the intended variant. |
| Inter; label/body 13/14px; section 16px | `--font-body`, `--type-label/body/card`, weight tokens | Existing family already uses Inter; distinguish section labels from page headings and distance-readable display text. |
| 38px sample fields / 40px buttons | `--control-sm/md/lg/xl`: 32/40/44/48px | Retain usable 40px ordinary and 44px touch families. Do not shrink screenshot-sized inputs proportionally to the reference image pixels. |
| 4/8/12/16/20/24 spacing | `--space-1…6`; legacy `--space-5` is 24px, not 20px | Never assume the supplied numeric suffix matches an existing token's value. |
| Modal/dropdown shadow | `--shadow-dialog`, `--shadow-dropdown`; existing portal primitives | Keep named semantic shadow ownership; arbitrary z-index increases do not repair a wrong portal host or clipping ancestor. |

## Surface and linked-entry inventory

Paths below are app-relative. Dynamic IDs, slugs, references and query state must remain dynamic. The complete source destinations remain in `surface-inventory.json`; this table groups equivalent controls by their actual contracts.

| Surface / relevant roles and linked entries | Current structure and style owners | Recommended reuse / consolidation | Evidence / untested scope |
|---|---|---|---|
| Workspace resource forms: `/admin/clinics`, `/admin/branches`, `/admin/patients`, `/admin/masters`, `/admin/qrs`; doctor clinic/location lists and permitted reception patient/QR paths | `resources.tsx` schema-driven `Editor`, `FormField`, `EditorAddress` → `AddressFields`, `RelationInput` → `ResourceLookup`, `ClinicMetadataFields`, `StatusSwitch`; `form-standard.css`, `compact-workspace.css`, `compact-ui.css` | Keep one renderer, validation/submission pipeline and schema. A's section order is clinic-specific. Do not impose it on patients, dates, locations or QR scope. | A changes clinic presentation; representative consumer evidence is in A. Full authenticated role/record combinations are not established. |
| Clinic management: `/admin/clinics/:clinicId/:section?`; contact/identity edit, location edit, formats, policy editor, links to schedules/exceptions and public clinic page | `ClinicSettings.tsx` uses `Editor`, `BranchSettings`, `FormSection`, `AppDialog`, `FormActions`; clinic settings CSS plus shared semantic controls | Preserve contextual wrappers, actual resource name/fields and read-only ownership checks. A resource-name-specific variant need not apply to an unnamed settings editor automatically. | Source verified. Every settings subsection and owner/doctor permutation not freshly browser-tested. |
| Staff: `/admin/staff?tab=doctors`, receptionist/admin tabs; `/admin/users`, doctor staff management, system users and role permissions | `Users.tsx`, `SystemUsers`, `CustomRoles`, `CustomRolePermissions`; shared fields, relation lookups and dialog; staff/doctor-specific layout CSS | Account Details/Work Assignment ordering is intentional. Keep contact verification beside its field and direct-creation/invitation differences. Do not substitute clinic ownership selector for staff assignments. | Shared control reach source verified. A's regression samples do not establish real staff creation, invitations or verification delivery. |
| Page/inline settings and profiles: admin/doctor/reception/patient `/profile`, `/settings`; format/notification/security tabs | `clinic.tsx`, `ProfileCompletion`, `ProfileFacts`, `FormSection`, `FormActions`, shared email/phone/address controls | Consolidate semantic field states, not page-level action placement. Inline actions stay in flow; a dialog's separated/sticky footer must not leak to a page form. Preserve independently dirty sections. | Source verified; no fresh save/reopen or cross-session profile acceptance is claimed. |
| Patient information: patient list row expansion and Details action → `PatientDetailsDrawer`; linked appointments/activity/documents and missing-field editor | `PatientInformation`, `PatientDetailsDrawer`, `RecordFacts`, `ProfileCompletion`, `PatientEditor`; patient CSS, shared tabs/controls | Reuse existing full editor for corrections, not a second abbreviated data form. Read-only information cards are not input sections. Preserve scoped capabilities and missing/loading/denied distinctions. | Source verified. A does not establish clinical record/document permissions, uploads or all tabs. |
| Scheduling: admin/doctor/reception availability/exceptions; doctor contextual schedule, Add session, linked-location hours | `SchedulingWorkspace`, `WeeklyScheduleEditor`, `CompactDayEditor`, `AddScheduleDialog`, `ScheduleDayDialog`, date/time picker family | Keep paired time tracks, multi-day validation and session-specific workflows. Reuse control states but not clinic section order. Retain existing date/time popup geometry and focus ownership. | Historical dedicated evidence exists; no fresh scheduling write or native picker cross-browser claim in this task. |
| Listings/search/pagination: resources, users, appointments, reports, communication, logs, masters; embedded clinic lists | `ListingControls` exports `FilterBar`, `Pagination`, live `SearchInput`; `ListingRegion`, `ResponsiveActionGroup`; `compact-listing.css`, `clinic-listing-toolbar.css`, `responsive-action-group.css`, workspace rules | Normalize presentation through existing header and pagination contracts. First classify server/local search, transactional versus immediate filters, bulk selection, columns/saved views, embedded title ownership and list/calendar switching. | Multiple source contracts verified. No claim that every toolbar currently mismatches; targeted fixture evidence is separate. |
| Filter drawers: Filters action, active chip → target field, saved view / quick filters | `FilterBar` → `AppDialog variant="drawer"`; `filter-panel-fields`, native constraint validation, draft reset/apply callbacks | Preserve live `Done` versus transactional `Apply filters`, Reset/Cancel semantics, focus target and overlay behavior. Not a centered create modal. | Source verified. Every filter/date combination remains untested here. |
| Other dialogs/confirmations: deactivate, bulk status, clinical warnings, template/integration editors, exact-record drawers | `AppDialog`, `ConfirmDialog`, guarded in-dialog discard panel, `LoadingButton`, `FormActions`; `app-dialog.css`, `shared-feedback.css` | Share shell/focus/busy/error conventions while retaining destructive tone and cancel-first focus. A discard panel is not a new resource editor; drawers preserve the listing context. | Source verified. No blanket visual acceptance of every dialog or destructive action. |
| Staff authentication: `/sign-in`, `/forgot-password`, `/set-password`, `/demo-login`, provider route; legacy login/reset redirects | `AuthShell`/`AuthCard`, `StaffLogin`, `PasswordFlows`, `PasswordInput`, `FormField`; base/auth and compact CSS | Preserve auth identity/security behavior. Shared controls can converge; marketing aside and full-page auth shell should not inherit modal dimensions. | Source verified; no real login/password reset/message sending tested by this assessment. |
| Patient authentication and registration: `/patient-login?mode=signup`, email/mobile selection, code entry and optional registration mobile | `PatientLogin`, `VerificationCodeInput`, `PhoneInput`, `AuthCard`, shared fields | Same visual field family, different proof/requiredness. Do not merge required login channel and optional signup contact semantics merely because controls look similar. | Source verified; no delivery, code verification or account creation. |
| Clinic registration/onboarding: `/register-clinic/*?`, `/onboarding` and completion/recovery | `ClinicRegistrationWizard`, `ClinicRegistration`, `ClinicAdminOnboarding`; `FormSection`, address/phone/searchable controls; `clinic-registration.css` | Keep multi-step draft/recovery, hours, consulting-owner setup and review. This is **not** the resource editor. A's five sections are not an onboarding replacement. | Source verified. Existing onboarding coverage is historical; no real setup performed here. |
| Public clinic/finder/booking: `/`, `/:clinicSlug`, `/:clinicSlug/:branchSlug`, `/guest-booking`, `/book/:reference`, `/scan-qr`, `/check-in` | `PublicHeader`, `PublicClinicPage`, `GuestClinicFinder`, `PublicBooking`/guest booking, scanner components; shared selectors and public-specific CSS | Public cards, visit steps, scanner preview and public navigation have different hierarchy from admin dialogs. Consolidate field/feedback primitives only with dedicated public-shell checks. | Source verified; no real booking/check-in/camera or slug permission verification. Signed-out screenshots alone would not verify populated booking states. |
| Queue/tickets/output: staff queue, `/display/:reference`, `/live-ticket`, appointment Booking ticket & QR; downloads/print; notification email previews/output | `ClinicDisplay`, queue/session components, `components/tickets`, appointment ticket/export helpers, email template/rendering owners | **Intentional exceptions:** distance typography, token prominence, QR quiet zones and geometry, printable tickets/PDF, notification email inline styles and client rendering. Browser UI style reuse must stop at these boundaries. | Not changed or re-rendered for acceptance here. A browser email preview does not prove delivered email rendering; a ticket screenshot does not prove PDF/print. |

## Prioritized findings

### Fresh browser samples outside A

These were captured from the running **development Preview**, signed out, without typing, submitting or changing records. They are not isolated role fixtures and do not establish signed-in behavior.

| Capture | Observed browser result | What it does not prove |
|---|---|---|
| `generated-artifacts/clinic-consistency/sign-in-mobile.jpg`, `/sign-in`, 390×844 | White rounded auth card within a separate blue aside/shell; labelled email/password fields and password reveal affordance fit the viewport. Sign-in, recovery and patient links remain distinct. The card continues below the viewport normally; it is not a clipped scrolling modal. | Login success, reveal interaction, autofill, keyboard, recovery delivery and bottom-of-page geometry were not exercised in this static capture. |
| `generated-artifacts/clinic-consistency/guest-booking-desktop.jpg`, `/guest-booking`, 1366×768 | Guest finder uses a wide full-page card, search and two-column clinic result cards. Search/control boundaries fit the visible card and there is no visible horizontal overflow. Result-card location actions and clinic-page links have separate treatment; this hierarchy intentionally differs from Add Clinic Group. | Search results after typing, location expansion, clinic-page navigation, booking or other viewport states. The capture includes current public development listings; their content was not altered. |

Neither static sample shows an obvious broken layout requiring an in-scope fix.
They **do** visibly confirm distinct auth/public shells and a different card/button
hierarchy from the reference modal. Calling those intentional workflow differences
“inconsistent modal styling” would be misleading. Source risks below remain
risks unless a specific rendered mismatch is cited.

The isolated shared-consumer baseline images under
`artifacts/clinicflow/generated-artifacts/clinic-group-reference/` add these
observations (fictional intercepted data, not authenticated roles):

- `before-consumer-branches-1366x768.png`: the location editor has neutral
  section heads, a required timezone and contact inheritance fields. Its section
  treatment differs visibly from the approved blue clinic strips; its field order
  is intentional and must not be replaced with clinic order.
- `before-consumer-patients-1366x768.png`: patient editing retains tabs, numbered
  groups, demographic help and a full-width compound phone field. Numbered
  headers are a deliberate patient workflow convention, not evidence to delete
  the patient grouping or tabs.
- `before-consumer-users-390x844.png` and the initial clinic mobile capture
  exposed an **actual readability defect**, not just a source risk: the selected
  phone country code wrapped one character per line into a tall control. The
  baseline also showed an oversized clear affordance near the footer. A's
  final report records the shared-control correction and its regression checks.
  Final clinic/User mobile images show a readable one-line country code and no
  clear control over the footer; the compact-control suite also passed. A zero
  page-overflow count alone cannot establish that
  the code text or touch targets are usable.

### 1. Several effective cascade owners remain — source risk, not an all-app visual failure

**Priority:** high before any later broad migration.

`main.tsx` loads `index.css`, `form-standard.css`, then `compact-ui.css`. `index.css` imports workspace/listing/uniformity sheets and mixes layered rules with late, unlayered screen rules. It also contains screen-scoped dialog/input/popup declarations and a dialog shadow `!important`. Component imports add more structural sheets. Consequently “loaded last” does not establish the winner across layer, specificity, media and ancestry boundaries.

**Affected:** ordinary inputs, textarea/file exceptions, dialog headers/bodies/footers, buttons, searchable controls, listings and portal content. **Recommendation:** retire declarations only after matching at-rule ancestry and computed before/after results for ordinary and excluded families; retain one semantic state owner in `compact-ui.css` and structure in established component/form sheets. Do not append another generic `.dq-input` family.

**Evidence:** verified source divergence risk; no claim all duplicates currently conflict. A's report records narrowly changed effective rules.

### 2. Parallel listing contracts need semantic comparison before consolidation

**Priority:** medium; future approval required.

`FilterBar` emits both `filter-bar` and `list-header` classes, with `lh-*` rows and separate advanced drawer callbacks. There is no separate `ListHeader` component to migrate to: class families are not component identities. Feature-specific page/panel headers also exist. `AdminListing` is primarily shared selection, bulk/status/export helpers, **not** another interchangeable toolbar. `compact-workspace.css`, `form-standard.css`, `compact-listing.css`, `clinic-listing-toolbar.css` and responsive action rules all address aspects of these layouts.

**Affected:** resource lists, staff, appointment, reports and communication lists and embedded clinic lists. **Recommendation:** build a capability matrix for immediate/draft filtering, source paging, title ownership and action disclosure before sharing more header structure; remove only proven equivalent CSS. Do not replace table/calendar or saved-view behavior for visual uniformity.

**Evidence:** verified parallel source contracts. Actual toolbar mismatch requires a populated browser sample at the same viewport/state; source class overlap is not sufficient.

### 3. Portals break ancestry-based styling and differ by menu purpose

**Priority:** high for any shared token change; A must explicitly cover its own portals.

`SearchableSelect` and multi-select use Radix popovers with command search, paging, selected-label retention and collision handling. `ui/popover.tsx` portals outside the trigger subtree with collision padding; workspace-only or dialog-only variables do not automatically follow. `RowMenu` deliberately portals into the enclosing dialog when applicable, otherwise the body, and performs its own edge placement and keyboard navigation. Profile menus, responsive action disclosure, native selects, suggestion input, date/time picker and Radix dropdown families are not identical controls.

**Affected:** clinic owner/classification/address/phone dropdowns; all shared lookups, filters, row/profile/context menus. **Recommendation:** explicitly carry the approved semantic presentation to the appropriate portal root using existing framework context/props. Keep search/selection/keyboard/state ownership in existing controls. Never solve a portal-host or modal-focus error by escalating z-index or moving nodes directly.

**Evidence:** source verified. A's current menu edge, search, selection and focus results belong to A; untouched families require their own browser samples.

### 4. Section implementations have functional differences

**Priority:** medium; no unrelated migration authorized.

Schema-driven `Editor` groups own field ordering, role-conditioned availability and validation visibility. `FormSection` is a reusable arbitrary-content section using `PageHeader`; `FormDisclosure` retains content while collapsed. `PatientInformation` sections are facts plus capability-bound edit links, not editable inputs. Registration sections live in a step/recovery flow.

**Recommendation:** share section presentation primitives where contracts match, but keep order/group definitions close to workflow schemas. A's clinic strip/icons must not reorder staff, patient, schedule or registration fields. Do not mistake similarly named CSS (`form-section-head` versus the actual `PageHeader` markup) for an effective style owner without reading the rendered structure.

**Evidence:** verified source differences. No universal modal/section layout recommendation.

### 5. Separate public/auth shells and exported output require separate acceptance

**Priority:** medium for future consistency work; output boundaries are mandatory now.

`.auth-layout` is the actual `AuthShell` wrapper; some semantic selectors mention `.auth-shell` alongside other shells, so inspect real ancestry rather than assuming the class name matches the component. Public finder/booking and registration add their own card/grid styles. Global native control rules may reach them while workspace-only ones do not.

**Recommendation:** use real signed-out and intercepted populated auth/public routes when evaluating shared changes, and list unsupported states explicitly. Keep native browser field autofill, code entry, password reveal and 44px touch checks separate from modal screenshots. Preserve public queue distance typography, QR geometry, print/PDF and email rendering styles.

**Evidence:** source risk, not proof of a broken sign-in page. No auth policy, output geometry or public workflow changed.

## Decisions and limitations

1. **Resolved for A:** clinic-specific approved appearance is opt-in through existing components/tokens. The older root palette is not silently replaced.
2. **Resolved for A:** preserve all fields absent from the image and real requiredness. “Assignment and Scope” means choosing the owning Clinic Admin where permitted, not granting arbitrary location/clinic powers.
3. **Not authorized:** global rollout of the newer primary/background/radii, listing migration, wholesale section conversion or public/auth redesign. These remain recommendations, not unfinished implementation of A.
4. Source roles/links have been inventoried; no all-route/all-role runtime acceptance is claimed. Fictional fixtures do not validate server authorization. Hosted authenticated, physical-device, Safari/Firefox and real native autofill paths remain unverified unless explicitly recorded in A.
5. This document and the generated source inventory are durable assessment evidence. Screenshot files under ignored `generated-artifacts` are local evidence, not deployable product assets or guaranteed Git-retained screenshots; A identifies their exact paths and results, and selected images are delivered separately.
