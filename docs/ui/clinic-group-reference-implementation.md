# A. Add Clinic Group reference implementation

Separate deliverable: [B. Application consistency assessment](application-consistency-assessment.md).

## Scope and implementation brief

The visual target is `attached_assets/image_1795183833411.png`; the two supplied
text references are specification/approximate CSS, not CSS extracted from the
image. The implementation brief included:

> Inspect the existing codebase before integrating the supplied CSS. Map the design tokens and component styles to existing components and selectors. Do not blindly append CSS or introduce duplicate class definitions. Reuse existing components, preserve their functionality and consolidate styling where appropriate. The JavaScript implementation must preserve existing application state, event handlers, API integrations and validation logic.

No stored entities, routes, schemas, APIs, validation rules, ownership powers or
permissions were renamed or changed. No registration replacement, real account
creation, notification sending, production/UAT mutation or publishing occurred.
One existing native-error bookkeeping defect was corrected to restore the
invalid → corrected → successful-submit path; see shared changes below.

## Field, role and component mapping

| Reference | Existing implementation retained |
|---|---|
| Icon, title, one short description | `AppDialog` optional `icon` and existing `description`; header styling remains in `app-dialog.css`. |
| Clinic Details | Schema-driven `Editor`: `name`, `slug`, `phone`, `email`, `clinicTypeId`, **description**. Shared `FormField`, `PhoneInput`, `EmailInput`, `RelationInput` and textarea bindings remain. Phone/email pair at sufficient width; clinic type is beneath. Slug remains optional on creation and disabled once saved. |
| Classification | Existing `ClinicMetadataFields`: `categoryId`, `customCategory`, `specialityIds`, `customSpecialities`. Category/specialities pair on wide layouts. Custom-entry controls, optionality, limits and meaning remain unchanged. |
| Address | `EditorAddress` → shared `AddressFields`: required address line, country, state, city, PIN; existing Area suggestions and Referral Code pair below. No screenshot-based requiredness invented. |
| Assignment and Scope | Existing single `adminId` lookup with eligible saved scope and role filters. Hint: “The Clinic Admin who owns this clinic group.” It does not grant arbitrary clinic/location assignments. |
| Status | Existing `StatusSwitch`, Active default and active/inactive payload contract. |
| Responsive last row | Existing 6/12-track editor grid: Assignment spans 4/8 tracks and Status 2/4 at sufficient container width; both stack below 560px. |
| Actions and lifecycle | Existing `FormActions`, submit pipeline, save mutation/error notice, query invalidation, guarded close, dirty confirmation and success close. Cancel then Add Clinic Group remain bottom-right on wide layouts. |

The permitted resource-list create entry remains **Super Admin only**.
Clinic Admin and doctor fixtures confirm no Add Clinic Group entry or owner
selector. These are frontend role fixtures, not server-authorization acceptance.
The resource editor remains distinct from registration and contextual clinic
settings; unnamed settings editors do not automatically adopt the clinic layout.

## Semantic token map and dimensions

`form-standard.css` scopes the approved variant to the clinic editor's dialog
and its portaled popovers. `UiVariantContext` carries `clinic-reference` through
React portals to `PopoverContent`; framework positioning/focus/state remain
unchanged. No new root theme or arbitrary z-index escalation was introduced.

| Reference role | Existing token mapped locally | Applied value |
|---|---|---|
| Primary | `--primary`, `--dq-blue` | `#1557BD` |
| Primary hover | `--dq-blue-strong` | `#10499F` |
| Focus | `--ring` and focused-control outline/border variant | `#4383DF`; invalid feedback border remains distinct |
| Selected/hover | `--surface-hover` | `#E7F0FF` |
| Text / secondary | `--ink`, `--foreground` / `--soft`, `--muted-foreground` | `#14294B` / `#536783` |
| Border / input | `--border`, `--input` | `#CFDBED` |
| Section strip | Section-owner token `--clinic-ref-strip` | `#E3EDFC` |
| Radius | Existing control/radius aliases; dialog boundary | 9px controls, 12px dialog |
| Typography | Existing Inter / type-label / type-body / heading weight | 13px labels, 14px controls, existing heading hierarchy |
| Root background | Existing `--dq-bg` unchanged | `#F3F7FC`, **not** a global switch to supplied `#F5F7FB` |

The existing medium dialog is 820px wide on desktop rather than blindly adopting
the approximate stylesheet's 960px. Ordinary controls retain 40px and mobile
touch controls 44px. Description remains a usable multiline field (64px minimum).
The extra retained fields, real help/error states and larger usable controls
mean the form scrolls more than the scaled reference image. Header/footer stay
available; the body is the scrolling area. This is not a pixel-identical image
reproduction or a claim that every field fits in one short viewport.

## Necessary shared corrections and affected consumers

1. **Phone country code:** the previous narrow-screen 44px `!important` clear
   button squeezed `+91 IN` vertically. Its existing owner now keeps a 24px
   visual icon with expanded touch hit area and sufficient country-column width.
   Phone country codes stay on one line without removing clearing or selection.
2. **Footer coverage:** searchable controls now isolate their internal trigger,
   value and clear layers, preventing them from painting over a sticky footer.
   Portaled dropdowns remain outside that local stacking context.
3. **Touch footer actions:** the existing semantic touch rule now wins over the
   legacy 40px dialog-footer declaration, retaining at least 44px actions.
4. **Corrected native errors:** a DOM-only error such as `input-address` could
   remain in React Hook Form after correction and block every later save.
   Only resolved errors of type `native` are cleared. Current native failures
   and registered validation errors remain authoritative. Behavioral tests
   cover invalid retry, corrected retry and preservation of an owner error.

Representative Location, Patient and User editors were rendered before/after.
Their neutral/numbered section conventions, root primary `#1552B0`, existing
fields and workflows remain, with the necessary shared phone/footer repairs.
The existing compact-control suite passed 9/9 after these shared repairs.

## Rendered and interaction evidence

All modal tests use fictional intercepted API contracts; no mutation reaches the
running backend. Success evidence asserts the actual submitted name, address
and Description, existing Active-default omission, disabled/busy state, exactly
one POST and the original success close. A separate 422 fixture asserts the
existing alert, retained values and one request.

Evidence directory:
`artifacts/clinicflow/generated-artifacts/clinic-group-reference/` (ignored).

| Coverage | Actual evidence |
|---|---|
| Before | `before-desktop-1024x683.png`, `before-desktop-1440x900{,-scrolled}.png`; reconstructed untouched source rendered in the same styled harness, not a historical authenticated session. |
| Desktop / short laptop / tablet | `after-desktop-1024x683.png`, `after-desktop-1440x900{,-scrolled}.png`, `after-laptop-short-1366x640.png`, `after-tablet-768x1024.png`; modal/child bounds, paired fields, section order and footer reachability checked. |
| Phone | `after-mobile-390x844.png`, `after-mobile-long-chips.png`; stacked sections, 44px actions, readable country code, local-number width, real emulated touch tap, contained/removable long chips and unobstructed save hit target. Not physical-device evidence. |
| Dropdowns | `after-dropdown-{open,empty,selected,error,loading,long-selected}.png`; loading resolves, remote search/empty/results, keyboard selection, Escape/menu-only dismissal, focus return, long owner selection, error/retry affordance and viewport bounds. Closing without choosing preserves current search; tests clear it explicitly before selecting. |
| Form states | `after-invalid.png`, `after-dirty-discard.png`, `after-busy.png`, `after-success.png`, `after-server-error.png`; success is now actual intercepted-save evidence, not the earlier post-submit frame. |
| Shared consumers / roles | `before-consumer-*`, `after-consumer-{branches,patients,users}-*.png`, `after-role-{clinicAdmin,doctor}.png`. No live signed-in identities used. |
| Native 200% Chromium zoom | `after-native-zoom200-1366x768.png`, `after-native-zoom200-1366x768-focused.png`, `native-zoom-geometry.json`; actual `chrome.tabs.setZoom(2)`, unchanged physical window, doubled DPR. CDP physical-surface captures avoid Chromium's clipped CSS-viewport screenshot. Dialog/footer fit and Description top/bottom clearance checked. |

## Commands and outcomes

Run browser commands from `artifacts/clinicflow`:

```sh
pnpm exec playwright test -c workspace-regression/playwright.config.ts --project clinic-group-reference
pnpm exec playwright test -c workspace-regression/playwright.config.ts --project clinic-group-reference -g 'owner dropdown: loading'
CLINIC_NATIVE_ZOOM=1 pnpm exec playwright test -c workspace-regression/clinic-group-zoom.config.ts
```

- Final expanded suite: 15 passed, one test initially failed because it selected
  before clearing a retained search, one native-zoom test intentionally skipped
  under the ordinary device config. After correcting **test synchronization only**,
  the focused failed case passed. All **16 nonzoom scenarios** therefore have
  passing evidence; this is not described as a single clean full-suite run.
- Dedicated native zoom: **1 passed**.
- Existing compact-ui suite: **9 passed** after shared phone/footer/state changes.
- Native validity behavioral tests: **6 passed**, including the added retry test.
- `pnpm --filter @workspace/clinicflow typecheck`: passed.
- `PORT=5173 BASE_PATH=/ pnpm --filter @workspace/clinicflow build`: passed.
  These are build-only nonsecret values, not a service configuration change.
  An initial build without managed service values failed on missing PORT;
  build retains existing large-chunk and upstream annotation warnings.
- Managed frontend restarted once after final application edits and served
  cleanly. No backend restart, schema operation or deployment was required.
- Inventory regenerated with `node scripts/compact-ui-inventory.mjs`.

Five existing source-test failures were reproduced against untouched source and
left unchanged (32/37 pass in both):
`page size remains numeric, retains caller-owned reset behavior, and ignores clear`;
`B11 no duplicate location count beside the clinic selector; one list heading count`;
`B13 Locations list uses the shared ResourcePage FilterBar toolbar`;
`section E: one booking progression and one patient editor that returns the new patient selected`;
`section E: guest booking is staged and only the Confirmation stage can create a booking`.

## Remaining limitations and decisions

- Real hosted privileged sessions, actual create/update persistence, physical
  phones, native autofill and Safari/Firefox were not exercised. Intercepted
  payload/role evidence does not claim them.
- The root palette/background, unrelated neutral/numbered section layouts,
  auth/public shells and other menu families remain intentionally unmigrated.
  A global palette/layout rollout needs separate approval; there is no unresolved
  business-rule decision introduced by this implementation.
- Ticket, queue display, QR, notification email, print and PDF geometry remain
  outside this change and are not claimed as newly verified here.
- Screenshots are local ignored evidence. Selected screenshots are delivered
  separately; tracked reports/tests retain the acceptance record after merging.
