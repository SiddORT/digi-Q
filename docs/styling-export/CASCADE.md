# Cascade and loading map

## Browser entry and imports: static facts

`artifacts/clinicflow/src/main.tsx:3` imports App before the three direct CSS imports:

1. `index.css` at line 6
2. `form-standard.css` at line 7
3. `compact-ui.css` at line 8

This is the direct entry source order, **not a claim those are the only styles or that all component imports precede/follow them in every build**. App imports clinic/workspace/public/auth components, which in turn import additional styles. Follow `indexes/import-graph.json` for each exact importer and line.

`index.css:1–5` imports Google Inter, Tailwind, `compact-workspace.css`, `components/compact-listing.css` and `components/uniformity.css`, in that textual order. `index.css:9–10` excludes workspace-regression and catalog-benchmark source scanning. `@theme inline` begins at line 23, base tokens at line 44 and legacy component rules at line 126. Additional component-layer blocks and unlayered overrides occur later; the entire file is retained.

`clinic.tsx:95–96` imports listing-view-controls and workspace-consolidation; line 103 imports booking-visit. Component CSS imports include routes, form controls, email editors, shared dialogs, public booking, queue screens and ticket presentation. The import graph records disconnected primitive definitions as retained source rather than claiming they render.

## Tailwind and layers

The Vite config imports `@tailwindcss/vite`, invokes `tailwindcss({ optimize: false })`, and includes React/Vite integration. The exact config and package manifest are included, without evaluated environments. The workspace catalog excerpt and installed package versions document the build inputs.

Tailwind v4's imported CSS establishes theme/base/components/utilities layers and reset inputs. First-party `@layer base` / `@layer components` content participates in that structure. Normal **unlayered** author declarations outrank normal layered ones regardless of simple source-position intuition. Within a layer/origin/importance, selector specificity and source order matter. Important layered declarations reverse the normal layer precedence; do not apply “last file wins” to important rules.

The original `@theme inline` mappings connect Tailwind colors and radii to app variables. Utility strings include responsive, hover/focus/disabled, group/peer, arbitrary selector, data-state, ARIA, dark and pseudo-element variants. All original class expressions are retained in context; runtime-generated strings are not evaluated. `cn` uses `clsx` followed by `tailwind-merge` (`src/lib/utils.ts`), so concatenation order alone does not describe which conflicting utility strings survive.

**No generated utility sheet is claimed in this export.** Supporting installed Tailwind reset/theme CSS and animation CSS are separate licensed inputs, not a complete build. Reproducing generated utilities requires the original scan scope, dependencies and build. Auto-detection can see additional source/fixture strings unless explicitly excluded: the two explicit `@source not` lines must not be interpreted as an exhaustive scan allowlist.

The separately authorized [production utility audit](PRODUCTION-UTILITY-AUDIT.md)
records isolated build observations, source evidence and focused scan regressions.
It does not add generated styles to this source handoff or approve replacement values.

## Cascade pressure points, not changes

- `compact-ui.css:15–35` documents the semantic input owner and adds selectors designed to override legacy workspace sizing. `compact-workspace.css:84` and `:183–185` style broad workspace/dialog controls; `uniformity.css:172` also assigns form dimensions.
- `compact-ui.css:48–80` protects switches, checkboxes, radio controls, selects and input groups from generic button rules. `communication.css:111–119` and `notification-page.css:89–96` add notification-switch exceptions. Those separate owners must be reviewed together, not flattened.
- `compact-workspace.css:239–255` repeats `.field-grid` to raise specificity for container-driven grids. `form-standard.css:72–79` adds conditional subgrid layout. Both file and container predicates matter.
- `uniformity.css:258` onward contains table/action overrides, including a fixed table rule followed by later intrinsic-width rules. Repeated selectors are inventoried with media contexts, not automatically labelled contradictory.
- `workspace-consolidation.css:12` uses `!important` on address spans; `uniformity.css:283` uses it for row-ticket padding. `index.css:639`, `:691`, `:696`, `:715` includes motion, touch target and dialog-shadow important declarations. Full untruncated locations: `indexes/important-declarations.json`.
- Global button/input/select/textarea/link rules in `index.css:134` are densely minified on one original line. Exact declarations are retained in the CSS source and selector index. Do not mistake one line for one selector.
- `form-standard.css:28` uses `.input-readonly`; invalid visuals often use `[aria-invalid=true]` and error classes, not native `:invalid`. Native state support must not be inferred from a visually similar application state.

For normal same-origin declarations, `:where()` contributes zero specificity; `:is()`, `:not()` and `:has()` use their most specific argument, and structural pseudo-classes contribute differently from pseudo-elements. The index preserves original selectors rather than assigning unreliable regex specificity scores.

## Responsive, animation and output predicates

All media/container/supports/keyframes/layer directives are in `indexes/at-rules.json`, with exact line locations. Important families include viewport width and height, coarse/fine pointer, hover capability, reduced motion, print/screen, form container widths 560/900px, subgrid support and height-limited dialogs.

Reduced-motion coverage includes broad legacy important rules and narrower compact control/help transitions (`compact-ui.css:235–238`, `compact-workspace.css:115`). Print CSS and self-contained ticket HTML are not browser default layout instructions. CSS file inclusion preserves these rules; the export makes no per-animation runtime assertion.

## Portals, themes and route-dependent styles

AppDialog uses a portal host; RowMenu may portal into the enclosing dialog rather than body; HelpTip portals with viewport/boundary geometry; OverflowText uses a Radix portal. Native ancestor selectors do not cross portal ownership the way the React component tree does. Exported JSX ancestor chains describe source nesting, not necessarily final DOM ancestry.

Review `AppDialog.tsx`, `RowMenu.tsx`, `HelpTip.tsx`, `OverflowText.tsx`, `row-menu-position.ts` and associated CSS context. Radix supplies available-height/trigger-width custom properties at runtime. Inline left/top/max-height/transform values depend on layout, refs, scroll and viewport. Dynamic geometry source is retained where identifiable, without evaluating it.

The mounted `ToastHost.tsx` sets `theme="light"`; retained `ui/sonner.tsx` reads `useTheme` from next-themes. A dependency and a retained consumer do not prove a mounted ThemeProvider. `ui/chart.tsx` defines light/dark selector maps and produces per-chart style blocks; its config colors remain dynamic. Do not promise a complete user-selectable dark theme from those definitions alone. App/provider and import context are included for that distinction.

The import graph distinguishes static imports, literal dynamic imports and unresolved/external dependencies. Current literal dynamic imports include PDF libraries in `tickets/ticket-pdf.ts`; conditional mounting, tabs and library portals can defer **use** even when a stylesheet is statically imported. No comprehensive lazy-route stylesheet order was observed or assumed. Vite development injection, optimized production extraction, asynchronous chunks and later style producers need an actual built/rendered check if cascade winners matter.

## External dependencies and certainty boundary

Inter is referenced both by `index.css` and `index.html` through Google Fonts; binaries/responses were not fetched. System-font/native fallbacks can differ by OS/browser. Radix, Sonner, cmdk, Vaul, Recharts, input-otp, resizable panels, Framer Motion, html2canvas and jsPDF may affect DOM, styles, animation or output geometry; installed version evidence is supplied, not dependency source dumps.

Static parsing establishes source text, locations and candidate relationships only. No computed styles, exhaustive route captures, portal states, accessibility behavior, print output, font loading or cross-role screenshots were measured during this export.
