# Architecture & decisions

## Goals

Replace the (now commercial) PrimeNG in our apps with a small library that contains only what we use,
with as few dependencies as possible, built on modern Angular (signals, standalone, zoneless-ready).

## Toolchain: Angular 21, peer range 21–22

Our consumer apps run Angular 21 and migrate away from PrimeNG _before_ moving to 22. Code compiled by a newer
Angular compiler may use runtime instructions an older `@angular/core` does not have, so the library is built
with Angular 21 (partial compilation) and declares `>=21.0.0 <23.0.0` peer dependencies.
Upgrade the workspace to 22 once all consumers are on 22.

## Dependencies

- Runtime: only `@angular/cdk` (peer) besides Angular itself, plus `tslib` (the allowed runtime dependency:
  `importHelpers: true` keeps the emitted helpers out of every file). Overlays, a11y (focus trap, key managers, live
  announcer), dialog, table, virtual scrolling and selection come from the CDK.
- `@angular/router` is a (non-optional) peer dependency because `fx-breadcrumb` uses `RouterLink` and needs `provideRouter`
  (decided: no `href` fallback). Apps without a router do not use `@flxgde/ui/breadcrumb`. `fx-menu` also imports
  `RouterLink` but only needs the router when an item with `routerLink` is rendered.
- No date, icon or utility libraries. Dates/numbers use native `Date` + `Intl`; icons are inline SVG or projected.

## Package layout: secondary entry points

Each component is its own entry point (`@flxgde/ui/button`, `@flxgde/ui/checkbox`, …), the primary entry `@flxgde/ui`
holds the shared core (`types`, `config`, `FxFormControl`, `injectId`). Apps only bundle what they import and
entry points can depend on each other (`button` → `spinner`).

Entry points with several template-facing declarables also export a bundle in `<entry>.module.ts`, modelled on
`CdkMenuModule`: a readonly array (`FX_TABS`, used as `imports: [FX_TABS]`) and an `NgModule` (`FxTabsModule`) that
imports and exports it, which eases the PrimeNG module migration. Internal building blocks (e.g. the table's filter
panel, `FxOptionList`) stay out. The injection tokens are named so they never clash with a bundle: `FX_TABLE_API` (table) and `FX_FIELD_CONTROL` (core
field contract).

In the workspace, `tsconfig.json` `paths` map `@flxgde/ui/*` to the sources, so the showcase runs against
source code without building the library.

## Public API and `@flxgde/ui/private`

**Public** is what a consumer writes: component / directive classes and selectors, their `*Module` and `FX_*` import
arrays, injected services (`FxDialog`, `FxToast`, …), `provideFxUi` and its config types, the documented helper
functions (`fxEquals`, `optionLabel`, `getPath`, …) and **every type in a public signature** (inputs, outputs, models,
method parameters and returns, template contexts). The table's template-mode directives (`th[fxSortable]`,
`tr[fxSelectableRow]`, `fx-cell-editor`, …) are official API. Everything else is internal.

- **Explicit barrels.** Every `index.ts` / `public-api.ts` lists its exports by name, no `export *`. A symbol that
  nobody outside its file needs is not exported from the barrel (it may stay exported from its file for specs).
- **`@flxgde/ui/private`** (`projects/ui/private`, modelled on `@angular/cdk/private`) holds the building blocks that
  several entry points share (input and checkbox style constants, overlay / leave helpers, `FxDropdown`, `FxDropdownTrigger`,
  tree and table style helpers, `keepIndexInView`, …). No stability guarantee, not for apps; the showcase must not import it.
- **Direction.** `@flxgde/ui/private` may import `@flxgde/ui` and other private files; the public core must not import
  `@flxgde/ui/private` (ng-packagr would see a cycle). Public entry points import private freely, but no public `.d.ts`
  may reference it. A type that appears in a public signature therefore lives in the core or its public entry point.
- **Exception: internal-use base classes stay exported.** Public components extend or embed them, so they appear in
  the `.d.ts`: the `FxTable` layer chain (`FxTableSource` … `FxTableScroll`), `FxDropdownControl`, `FxOptionsControl`,
  `FxOptionList`, `FxOption`, `FxTemplateDialog` (+ hooks / config), `FxDatePickerInputs`, `FxEditCell` and
  `FxOrgChartContext` (appear in signatures of `FxTableEditing` / the organization chart). Their JSDoc says "not for
  direct use, may change in any release". Replacing inheritance by composition is a ROADMAP TODO.
- **Checks** (`scripts/check-public-api.mjs`, part of `npm run lint`): (1) no `export *` in a barrel; (2) no public
  `dist/ui/types/flxgde-ui*.d.ts` (except `flxgde-ui-private`) declares a symbol it does not export (an exposed namespace
  import of a styles file leaks dozens of `declare const`) or imports `@flxgde/ui/private` – it needs a library build, so
  lint skips it without `dist/ui/types` and `npm run build:ui` enforces it right after `ng build ui`; (3) nothing in
  `projects/showcase` imports `@flxgde/ui/private`.
- **Bundle budget.** The public `FxFormControl` in the core pulls `@angular/forms` into the initial chunk of an app
  that only imports `provideFxUi` from `@flxgde/ui` (about +42 kB raw / +8 kB transfer), hence the 520 kB initial
  warning budget of the showcase (`angular.json`).

## Styling & theming

- Components are styled with Tailwind utilities in their templates / `*.styles.ts` files. The consumer's
  Tailwind build generates the CSS: apps add `@source '../node_modules/@flxgde/ui'`. Class strings must therefore
  be **literal** (no string concatenation of class fragments).
- `projects/ui/styles/theme.css` (shipped as `@flxgde/ui/theme.css`) defines every design token as a CSS variable
  (`--fx-primary`, `--fx-bg`, `--fx-radius`, …) for light and dark (`.dark` / `[data-theme=dark]`).
- An `@theme inline` block maps tokens to Tailwind utilities (`bg-fx-primary`, `rounded-fx`). `inline` makes
  Tailwind emit `var(--fx-…)` directly, so values resolve at the element and **scoped overrides work**.
- Derived colors (hover, tints) use `color-mix()` at the element, so overriding one base color is enough, globally or
  per scope. Exception (owner decision: keep the scope fix, accept the trade-off): `--fx-ring-color` and
  `--fx-control-*` reference other tokens, and a custom property is resolved where it is declared, so they are
  declared on every theme scope (`:root`, `.light`, `.dark`, `[data-theme]`). A custom scope like
  `.admin-area { --fx-primary }` does not recompute them, and an app overriding one of them on `:root` must repeat it
  for `.dark`.
- Severities are expressed through four private variables (`FX_SEVERITY_VARS`), which keeps the class matrix
  (severity × variant) small: `--_fx-c` (backgrounds, borders, graphics: 3:1), `--_fx-c-contrast` (text on top of
  `--_fx-c`), `--_fx-c-text` (the color **as text**, 4.5:1) and `--_fx-c-shade` (what solid hover/active mix toward).
  `--_fx-c-text` / `text-fx-<severity>-text` is derived: `color-mix(in oklab, var(--fx-<sev>) 75%, var(--fx-text-mix))`
  with `--fx-text-mix: black` in light and `white` in dark (neutral, so the hue stays saturated; follows overrides);
  an explicit `--fx-<severity>-text` pins it. P = 75 % was picked with `scripts/check-contrast.mjs`: at 80 % light warn
  on `--fx-bg-emphasis` is only 4.60, at 85 % it fails; at 75 % the weakest text pair is 5.28. Components rendering
  severity as text use `--_fx-c-text`; status icons too, because light warn as a graphic on the message tint is 2.93.
  Solid hover/active must keep 4.5:1 with the contrast text: they mix toward `--_fx-c-shade`, default `--fx-fg`
  (darker in light, lighter in dark). A severity whose contrast text is dark in light mode (warn) sets
  `--fx-<severity>-shade` to a light color, otherwise hover would darken it toward the text color (3.82 / 3.09).
- Entry points share class constants through `@flxgde/ui/private` (e.g. `INPUT_BASE` / `INPUT_SIZES`, used by input and
  datepicker) instead of copying strings; the constants are not public API. Copies stay where an
  import would add a dependency between unrelated entry points (the select trigger in `listbox` copies the input look).
- Component-specific knobs follow `var(--fx-<component>-<prop>, <global token>)`, e.g. `--fx-button-radius`.

- Components never leak a z-index: internal stacking (`z-10` on a focused segment, sticky headers, masks) happens inside
  an `isolate` host or wrapper, so a library component cannot paint over page chrome such as a sticky top bar.

## Theme presets (mechanism)

- `theme.css` declares `@layer fx-base, fx-theme;`. The defaults sit in `fx-base`; a preset file puts its
  `--fx-*` values in `fx-theme` under `[data-fx-theme='…']`, so it overrides the defaults and an app's unlayered
  overrides still win. This order holds when `@import 'tailwindcss'` comes **before** `@flxgde/ui/theme.css` (as in the
  docs); in the other order our layers would sit below Tailwind's. Presets only set variables, never properties
  (the layers sit above Tailwind's utilities).
- Components expose **hooks** whose defaults reproduce today's look exactly (verified with computed styles before /
  after): raised (`--fx-raised-bg-image`, `--fx-raised-shadow`, `--fx-pressed-*`; an image **overlay** on top of the
  severity color, so it works for every severity and hover shade), recessed (`--fx-inset-shadow`, replaced by the focus
  ring), `--fx-checked-shadow` (checked checkbox / radio extra layers, not declared), `--fx-surface-border` (outer
  border of card, panel, overlays, drawer, toast, not declared), `--fx-sunken-bg` (table / panel header), tabs (`--fx-tab-active-bg|fg|ring`, `--fx-tab-indicator`) and
  typography (`--fx-heading-font|weight`, `--fx-label-weight`, shared `--fx-text-transform|tracking`). The class `fx-heading` / `fx-label`
  (Tailwind `@utility` in theme.css) applies them.
- Surface shadows need no extra token: card, dialog, drawer, menu, popover and toast already use `--fx-shadow` /
  `--fx-shadow-lg`, a preset redefines those (and can add a light inner top edge as an `inset` layer).
- Hooks with a literal default (raised / pressed / inset shadows and images, `--fx-tab-active-bg`, the two weights)
  are declared on `:root` only, so a preset on any element (or `.light` / `.dark` island inside it) keeps working.
  Hooks that would reference a base color (`--fx-sunken-bg`, `--fx-tab-indicator`, `--fx-tab-active-fg`) or inherit
  (`--fx-heading-font`, `--fx-text-transform`, `--fx-text-tracking`) are **not declared**: components use a per-element
  fallback (`var(--fx-sunken-bg, var(--fx-bg-muted))`), so scoped overrides of the base colors keep working and
  the plain look keeps inheriting. A preset sets them literally. Only `--fx-ring-color` and `--fx-control-*` keep the
  declared-on-every-scope trade-off.
- Preset files: `projects/ui/styles/themes/<name>.css`, exported as `@flxgde/ui/themes/<name>.css` (assets glob and
  `exports` in `package.json`). Two blocks inside `@layer fx-theme`: light (`[data-fx-theme='x']` plus a `.light`
  island inside it) and dark (`:is(...)` of the preset element with `.dark`, with a dark ancestor, with a dark
  descendant island; the `:is()` has the highest branch specificity, so dark beats light on the same element).
  Limitation: a `.light` island **between** a dark ancestor and the preset element (`body.dark > .light >
[data-fx-theme]`) still resolves dark, CSS cannot find the nearest scope above an element. Put `.light` / `.dark` on
  the preset element itself or inside it. Each preset file also declares `@layer fx-base, fx-theme;` itself, so the
  order does not depend on the import order.
  Derived tokens (`--fx-ring-color`, `--fx-control-*`, `--fx-sunken-bg`) are redeclared in both blocks; mode-independent
  hooks (typography, tab indicator) sit in the light block and are inherited.
- `--fx-page-bg` is a hook (not declared in `theme.css`, fallback `--fx-bg`, in `THEME_TOKENS`) for the area behind the
  surfaces; a preset cannot paint it, the app applies
  `background: var(--fx-page-bg, var(--fx-bg))` (the showcase body does).
- `scripts/check-contrast.mjs` parses every file in `themes/` (light block, dark block over it) and checks the same
  combinations as for the default theme, plus the raised overlay (`--fx-raised-bg-image` stops over the solid and
  hover colors) and the active tab text. Colors in a preset must be plain `oklch(L C H)` values for the check (an unparsable gradient fails the build).
  Form control borders (`--fx-control-border`, default `--fx-border-strong`) must reach 3:1 on the control, bg, page and
  sunken surfaces and the focus ring (`--fx-ring-color`, color over bg and page, alpha respected) 3:1 on bg and page, in
  every theme and mode, no exceptions (WCAG 1.4.11; the default ring is the primary at 80 %, Relief Light uses
  `--fx-primary-text`, Relief Dark the primary at 60 %; the focus ring of a filled active tab is `--fx-tab-active-ring`). `--fx-surface-border` (hook, fallback `--fx-border`) is the outer border of card, panel,
  overlays, drawer and toast; Soft sets it transparent so only shadows show.
  Presets also get `--fx-page-bg` / `--fx-sunken-bg` as surfaces. A documented exception is a marker comment
  `/* contrast-exception: <severity> graphic <light|dark> */` in the preset file (Relief: primary graphic, light);
  the script prints every exception it applies, text rules have none.
- The showcase radius slider only overrides the preset radius once moved (`null` = preset value).

## Motion

- Tokens in `theme.css`: `--fx-duration-fast` 100 ms (hover, color, focus ring), `--fx-duration` 150 ms (state
  changes: check, toggle, tab), `--fx-duration-slow` 220 ms (overlay enter/leave, expand/collapse; nothing is longer),
  and the easings `--fx-ease-out` (enter), `--fx-ease-in` (leave), `--fx-ease` (state). `--fx-transition` stays as a
  compatibility alias (`var(--fx-duration) ease`).
- Components use Tailwind classes, never inline values: `duration-fx-fast`, `duration-fx`, `duration-fx-slow`,
  `ease-fx`, `ease-fx-out`, `ease-fx-in` (mapped in the `@theme inline` block via `--transition-duration-fx*` /
  `--ease-fx*`, so scoped overrides work).
- `prefers-reduced-motion: reduce` sets all three durations to `0ms` in one media block in `theme.css`; nothing else
  has to care. Tailwind's default transition duration/easing point at `--fx-duration` / `--fx-ease`, so a bare
  `transition-colors` follows the tokens too. Consumers who override the duration tokens themselves (unlayered or
  scoped) win over that media block and must zero them under reduced motion on their own.
- Preferred animated properties: `opacity`, `translate`/`scale`, colors, `box-shadow` and `grid-template-rows`.
  Existing exceptions: progressbar `width`, radio `border-width`, field label `transition-all`, and the indeterminate
  progressbar loop (`1.4s` keyframe animation, `motion-safe` only – a loop, not a transition).
- Leave animations of overlays: CDK overlays are removed by code, so `fxLeave` / `fxLeaveOverlay` (`@flxgde/ui`; building
  blocks like `FxDropdown` from `@flxgde/ui/private`) set `data-leaving` + `inert` on the pane and its content
  root and run the real close (dispose / detach) after `transitionend` or, at the latest, duration + delay + 50 ms;
  with a 0 ms duration (reduced motion) they close synchronously. Style the leave with `data-leaving:` variants next
  to the `starting:` ones. The CDK backdrop fade uses the tokens (`FX_OVERLAY_BACKDROP`, `!` because the CDK's own 400 ms
  rule is not beaten by Tailwind utilities, which sit in `@layer utilities`) and `fxLeaveOverlay` removes `cdk-overlay-backdrop-showing` at leave start, so the
  backdrop fades together with the panel.
  - **Toast:** each item sits in a wrapper that uses `animate.leave` (fade, slide, `grid-template-rows: 1fr → 0fr`
    and a negative margin cancelling the stack gap, so the others move up; `grid-rows-[0fr]!` and `ease-fx-in!` need `!` against the equal-specificity base classes).
    Custom content: `FxToastOptions.template` (an `<ng-template>` of the caller, no template element exists) is rendered by
    `fx-toast-item` with `ngTemplateOutlet` instead of summary and detail, inside the same frame (stripe, close button,
    timer, hover pause); context `{ $implicit: message, dismiss }`, `data` rides on the message. `summary` stays required and, with `detail`, is announced by the `LiveAnnouncer`. Template reads must be signals (plain fields of an OnPush host go stale); the toast outlives the declaring component, so keep `life` > 0 or dismiss it on destroy.
    Escape closes the toast that contains focus (else the newest); dismissing a toast that held focus moves focus to the next remaining toast, otherwise focus is left alone (timer dismissals do not move focus).
    Life bar: `scaleX` keyframe
    `fx-toast-life` with the life as inline duration, hidden under `motion-reduce`. `FxToastStore` owns one
    `FxToastTimer` per message; hover or focus inside the toast pauses timer and bar (remaining time is kept). This only helps with WCAG 2.2.1 (time limits), it does not satisfy it: sticky toasts
    (`life: 0`) remain the way to avoid a time limit.
  - **Message:** closing fades the message out (`fxLeave` with `inert: false`, focus moves to the next focusable element
    first); `hidden` is set and `closed` emitted after the fade. Chips cannot remove themselves: consumers add
    `protected readonly chipLeave = FX_CHIP_LEAVE` and `[animate.leave]="chipLeave"` in their `@for`, otherwise the chip disappears instantly.
  - **Panel / table rows:** panel expand/collapse and table detail rows animate `grid-template-rows` (0fr ↔ 1fr, inner
    `overflow-hidden`); the detail row leaves via `(animate.leave)="fxDetailLeave"` (drops its `id`, plays `data-leaving:`).
  - **Tabs / stepper:** panel content fades in on switch, enabled after the first render (`afterNextRender`).
    **Sort icon:** the active arrow fades (opacity), no rotation.
  - **Block UI:** the mask uses `animate.leave` (inline mask and the CDK overlay of `fullScreen`).
  - **State changes when the leave starts, only the DOM disposal is delayed.** `FxDropdown`, popover and tooltip
    update `isOpen` and restore focus first, then animate. Dialogs (`fxAnimateDialogLeave`, which wraps
    `DialogRef.close` so the CDK's own Escape/backdrop paths animate too): `FxDialogRef.isOpen`, the template
    dialogs' `visible` model and `hidden` change at close start, so reopening during the animation opens a fresh
    dialog; the CDK `closed` event and therefore `FxDialogRef.closed` / `result` resolve after the animation. Focus
    returns to the opener before the animation starts.
  - **Menu:** content removed by Angular (`@if`/`@for`, and the template of the CDK menu, which is a view detached by
    the CDK) uses Angular's built-in `animate.leave` (`animate.leave="opacity-0 -translate-y-1"` on the menu root, the
    transition itself is on the element). The CDK menu counts as closed at once, so no CDK patching is needed.
- No animation on first paint: enter transitions that would otherwise run for content that is already there
  (tab / step panels, table detail rows) are enabled after the first render (`afterNextRender`).
- Specificity: a state class and the base class of the same property have equal specificity (the later one in the
  CSS wins) – leave / state classes that override a base value use `!` (`grid-rows-[0fr]!`, `ease-fx-in!`).
- Plan and decisions: `docs/plans/motion.md`.

## Forms

`FxFormControl<T>` (`projects/ui/src/lib/form-control.ts`) is the base of every form control:

- Signal API: `value = model<T>()`, `disabled` / `invalid` / `required` inputs, `touched` model.
- `ControlValueAccessor`, registered via `provideFxValueAccessor()`. Subclasses call `updateValue()` on user input
  and override `coerceValue()` for form-written values (e.g. `null`).
- **Error state = `invalid && touched`** (`errorState`), so untouched required fields are not red on load. This
  matches angular.dev's Signal Forms guidance (`touched() && invalid()`). The source is the `invalid` / `touched`
  inputs (Signal Forms) _or_ the bound `NgControl` (ngModel, reactive forms), read by `injectNgControlInvalid()`.
  `errorState` drives `aria-invalid`; styles only use `aria-invalid`, never
  per-component `ng-invalid.ng-touched` selectors. `NgControl` is looked up lazily in `afterNextRender` (injecting it in
  the constructor is a cycle with `NG_VALUE_ACCESSOR`); classic controls are followed via `control.events`, the Signal
  Forms interop control is signal based. Consequences: no error state before the first render (SSR), and swapping the bound control at runtime
  (`[formControl]="a"` to `"b"`, changed `formControlName`) is not followed.

### Signal Forms (`[formField]`)

Checked against angular.dev/essentials/signal-forms (written for v22) and the `FormField` source of 21.2 and 22.3:

- `FormField` **prefers a ControlValueAccessor** when the host provides one (both versions). Our controls therefore
  run through the CVA path for value / touched / disabled. In addition `FormField` sets the field state on inputs of
  the same name – `disabled`, `invalid`, `required`, `touched`, `name`, `errors`, … – which is why the controls expose
  them. Covered by the contract test in `form-control.spec.ts`.
- We deliberately do **not** rely on the pure signal contract (`FormValueControl` / `FormCheckboxControl`): it changed
  between 21 and 22 (`touched` model + `touchedChange` in 21 → `touched` input + `touch` output in 22), and boolean
  controls are expected to use `checked` instead of `value`. The CVA path is stable across our peer range 21–22.
  Revisit (e.g. `checked` for checkbox/toggle) once the API is stable and we drop Angular 21.
- Plain text inputs are **not** wrapped: `fxInput` is a directive on native elements, so all form APIs work natively;
  `[formField]` sets `invalid` / `touched` on the directive as well.

## Shared building blocks

Behavior that several components need lives once in the core (`@flxgde/ui`, `projects/ui/src/lib`) or, if internal, in `@flxgde/ui/private` (`projects/ui/private`), not in a
component entry point and not in separate packages. These blocks are internal (not documented for apps), so
they can change freely. Planned after the app scan (2026-11-24):

| Block                                                                                                                  | Used by                                                               | Built on                                                                                                                                                                                                                                                                            |
| ---------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Field contract (`FX_FIELD_CONTROL`: `filled`, `focused`; error / disabled stay CSS based via `aria-invalid`, `:has()`) | FloatLabel, IftaLabel, IconField, InputGroup around any field         | `fxInput`, `FxFormControl` implement it                                                                                                                                                                                                                                             |
| Option list with filter (keyboard, type-to-filter = "autocomplete", empty state, option templates)                     | Select, MultiSelect, Listbox, table column filters                    | CDK `ListKeyManager` over the data (decided before M4)                                                                                                                                                                                                                              |
| Option accessors (`optionLabel` / `optionValue` / `optionDisabled` as key or function)                                 | Select, MultiSelect, Listbox, SelectButton, TreeSelect, table `field` | Plain functions                                                                                                                                                                                                                                                                     |
| Selection model (single / multi, compare via `dataKey`) – built in M4 (`isSelected`, `toggleValue`, `fxEquals`)        | Select, MultiSelect, Listbox, SelectButton, table and tree selection  | Pure helpers on the value model (no `SelectionModel`)                                                                                                                                                                                                                               |
| Dropdown overlay (connected, trigger width, outside click / Escape closes)                                             | Select, MultiSelect, DatePicker, TreeSelect, column filters           | Existing `overlay.ts` (`fxConnectedPositions`)                                                                                                                                                                                                                                      |
| Severity icons + colors (`FxStatusIcon`, built in M3)                                                                  | Message, Toast                                                        | `FX_SEVERITY_VARS`                                                                                                                                                                                                                                                                  |
| Texts + locale (`FxLabels`, `locale`)                                                                                  | Paginator, MultiSelect, filters, DatePicker                           | `provideFxUi()`, `Intl`                                                                                                                                                                                                                                                             |
| Tree data model (flatten, expansion state, derived check state)                                                        | Tree, TreeTable, TreeSelect, OrganizationChart                        | `private/tree.ts` + `private/tree-check.ts` (types `FxFlatNode` / `FxCheckState` in `src/lib/tree.ts`): flat list of visible nodes (`flattenTree`), own key handling (`tree-keys.ts`, APG tree pattern); no `CdkTree` (its data source / outlets do not fit signals and table rows) |

Reusable visual pieces stay normal components that others import: Skeleton (table loading). The paginator is internal to the table (no entry point).

Small helpers added by the clean-code plan (`projects/ui/private`, exported from `@flxgde/ui/private`, internal, no stable API; `getPath` is public in `@flxgde/ui`): `fxDevWarn(scope,
message)` (dev-mode `console.warn`), `FX_FOCUSABLE` (tabbable selector), `fxFormat(template, values)` (`{0}` /
`{name}` placeholders for labels), `fxIdFragment(value)` (injective id part for option ids), `FX_OPTION_ITEM_SIZE` + `fxItemSizeAttribute(fallback)` (row height input transform for option lists) and
`FX_VIEWPORT_MARGIN` / `fxConnectedPositions` / `fxLeaveOverlay` (overlay placement and leave animation).

**`FxDropdownTrigger`** (`@flxgde/ui/private`) is the shared open / close logic of Select, MultiSelect and TreeSelect:
a plain class created by the owner (composition, like `FxDropdown`), configured with `FxDropdownTriggerOptions`
(trigger element, panel template, disabled, `markTouched`, `afterOpen`, `onClosed`). It opens on ArrowDown /
ArrowUp / Enter / Space, marks the control touched on close and returns the focus to the trigger unless the user
clicked outside. TreeSelect renders an `fx-tree` in the popup, not the option list.

The field contract and the status icon were built in M3; option accessors, option list, dropdown overlay and the
selection helpers in M4.

**`@angular/aria` evaluated before M4 – not used.** In 21.2 every directive is `@developerPreview 21.0`, the package
pins `@angular/cdk` to its exact version, and the API changes between majors (21.2 `Listbox` has a `values` model,
the v22 guide binds `value`). With our peer range 21–22 we would support two preview APIs. The option list uses
the CDK `ListKeyManager`, the CDK overlay and `cdk/scrolling` instead. Revisit once we are on Angular 22 and Aria is
stable.

**Virtual scroll is generalized.** Every list-like component (Listbox, Select, MultiSelect, later the table) offers
PrimeNG's `virtualScroll` + `virtualScrollItemSize` and renders with `cdk-virtual-scroll-viewport` (fixed item
size). Keyboard navigation and the active item work on the **data index**, not on DOM elements (most rows are not
rendered): a `ListKeyManager` over the item array, ids derived from the index for `aria-activedescendant`,
`aria-setsize` / `aria-posinset` on rendered rows. `keepIndexInView()` (`@flxgde/ui/private`) scrolls only as far as
needed – the CDK's `scrollToIndex()` always aligns the row to the top. Lazy loading (table, M5) builds on the
viewport's rendered range.

**Selection is derived from the value.** No `SelectionModel` from `cdk/collections`: the control's `value` model is
the single source of truth, `isSelected` / `toggleValue` are pure helpers. Option helpers live in the core (no CDK
import); the option list and the dropdown overlay live in `@flxgde/ui/listbox`, so `cdk/a11y` and `cdk/overlay` stay
out of the core bundle.

## Selection controls (M4)

- **Entry points:** core `@flxgde/ui` has the pure helpers (`option.ts`, `selection.ts`). `@flxgde/ui/listbox` holds the
  building blocks (option list, `fx-option`, templates, `FxDropdown`, `FxOptionsControl`, `FxDropdownControl`) and the
  Listbox. Select, MultiSelect and SelectButton sit on top. `keepIndexInView()` lives in `@flxgde/ui/private`.
- **Inheritance instead of copies:** `FxOptionsControl<T>` (options, accessors, groups, filter, templates, virtual scroll
  inputs, `entries`) → `FxDropdownControl<T>` (trigger + popup, open/close, focus) → `FxSelect` / `FxMultiSelect`.
  Listbox extends `FxOptionsControl`. `buildEntries()` turns `options` into flat or grouped, filtered entries once.
- **Option list + key manager:** `fx-option-list` owns a CDK `ListKeyManager<FxOptionItem>` over the **item array** (not
  DOM elements). Option ids are `${listId}-${index}`, so `aria-activedescendant` is valid before a row is rendered.
  The owner of the focus forwards `keydown` to `handleKeydown()`: arrows skip disabled options, Home / End, PageUp /
  PageDown, typeahead (only without filter input), Enter / Space select. Active option scrolls into view
  (`scrollIntoView({ block: 'nearest' })`, or `keepIndexInView` with virtual scroll).
- **Focus handling of Select / MultiSelect:** without filter the focus stays on the trigger
  (`aria-activedescendant` points into the popup). With filter the focus moves into the filter input when the popup
  opens (the input carries `aria-activedescendant`) and back to the trigger when it closes – except after an outside
  click. Tab closes the popup and moves on from the trigger. `focused` of the field contract is also true while the
  popup is open, so a float label does not drop while the user picks an option.
- **Triggers:** Select uses a native `<button role="combobox">` (disabled, focus, Enter / Space for free), MultiSelect a
  `<div role="combobox" tabindex="0">` because chips with remove buttons must not sit inside a `<button>`. Keyboard
  open / Space / Enter are handled in code (default prevented, so no synthetic click).
- **Known limitations:** groups are flat with virtual scroll (no `role="group"`); the MultiSelect toggle-all
  checkbox is mouse only (Tab closes the popup).

## Table (M5)

- **Layer chain instead of one big class:** each layer extends the one below (all abstract except the concrete `FxTable` on top), so every file
  stays under 150 lines; the building blocks only talk to `FxTableApi` (token `FX_TABLE_API`). Bottom to top:

  ```
  FxTable            inputs of the config columns and the template, the actual component
  FxTableScroll      scrollHeight, virtual scroll (viewport injector)
  FxTableTemplate    template mode, building-block API behind FX_TABLE_API
  FxTableEditing     the one open cell (inline cell editing)
  FxTableExpansion   row expansion (detail rows)
  FxTableSelection   row selection derived from the `selection` value
  FxTableFilterDisplay  filter UI mode (menu / panel), open filter state
  FxTableColumnOrder column order (keyboard + drag), locked columns
  FxTableData        filter / sort / page pipeline
  FxTableSource      value, state, rows, lazy mode, state storage
  ```

  Composition would be cleaner (open TODO in the roadmap); the chain is kept because the layers share one `T` and
  the signal state of the base.

- **Lazy mode:** the table skips filter, sort and paging and returns `value()` as the current page. `lazyLoad` is
  emitted from an `effect()` over the state (plus `first` / `rows`, JSON equality, so unrelated state writes do not
  re-emit). `first` is not clamped in lazy mode (without `totalRecords` the total is only the current page).
- **State storage:** `readTableState` validates per field and drops invalid ones, so a broken or hand-edited
  storage never breaks rendering. Values are raw JSON (a `Date` filter comes back as an ISO string, custom
  `filterFn`s must cope). An `in` filter with a non-array value counts as inactive. Selection and expanded rows are not stored.
- **Virtual scroll:** native CDK table virtual scrolling: `CdkTable` injects `CDK_VIRTUAL_SCROLL_VIEWPORT` and
  renders the rows itself (no `*cdkVirtualFor`). The config table lives in one shared `ng-template`, so the viewport
  is passed to it with `ngTemplateOutletInjector` (`FxTableScroll.viewportInjector`). Not combined with template
  mode or row expansion (the CDK rejects conditional row defs inside the viewport, so the detail row def and the
  toggle are not rendered). Needs `scrollHeight` and a fixed row height (`virtualScrollItemSize`).
- **Cell editing:** `FxTableEditing` (layer between expansion and template mode) only knows the one open cell (an
  `FxEditCell` handle with `finish()`, exported as a type because it appears in signatures, not for direct use) and emits `editInit` / `editComplete` / `editCancel`;
  `td[fxEditableCell]` owns the behavior and `fx-cell-editor` switches between the `fxCellInput` / `fxCellOutput`
  templates. Values are not managed (PrimeNG-like): the editor mutates the row, Escape writes the stored value back
  with `assignField`. Opening a cell commits the one that is open, and renders the editor synchronously
  (`ApplicationRef.tick()` in the click handler) so the input has focus before the next key press; no text is
  selected (PrimeNG only focuses).
  - **Config mode** reuses `FxEditableCell` itself: the `td` of every data cell carries `[fxEditableCell]="row"`
    (disabled unless the column is `editable` and has an `fxColumnEditor` template, so it is inert elsewhere) and
    the cell template swaps in the editor via the `#edit="fxEditableCell"` reference. No second implementation.
    The cost is honest: a directive plus two host listeners (click, keydown) on every config data cell, even without
    editable columns; the document listeners exist only while a cell is open (added in `open()`, removed in
    `finish()`, no per-cell effect). Use `virtualScroll` for very large tables. Dev mode warns about `editable`
    columns without an `fxColumnEditor` or with a `type`.
  - **Rows replaced while editing:** replacing `value` with new row objects while a cell is open destroys the
    editor and reports `editComplete` with `index` -1 (the typed value stays in the old object); a sort click
    commits first (it is a click outside).
  - **Escape** is a `document` keydown listener while editing (registered in an `effect`): popups of the editor
    (`fx-select`) handle Escape on `body` via the CDK overlay dispatcher and call `preventDefault()`, so the first
    Escape closes only the popup. A "some overlay is open" check would be wrong (toasts are overlays too).
  - **Outside click** is a `document` click listener; clicks inside any `.cdk-overlay-container` (select popups, but
    also toasts) never count as outside.
  - **Tab** moves by clicking the next `[data-fx-editable]` cell of the same rendered table (document order, so
    only within the current page, like PrimeNG); at the edge the key is not prevented and the browser moves on.
  - **Focus:** every editable cell keeps `tabindex="0"` (one tab stop per cell, like `fxSelectableRow`), also while
    another cell is being edited; `data-fx-editable` is in the table's INTERACTIVE list, so clicks on it never
    toggle a selectable row. The cell's own focus outline is off while editing (the input shows the ring).
  - A cell that leaves the page while editing (page change, filter) commits from its destroy hook with `index: -1`.
- **Column reorder:** `FxTableColumnOrder` (layer after `FxTableData`) keeps the order in `state.columnOrder`;
  `orderColumns` applies it to `columns` (selection / expansion columns keep their slot, unknown fields are dropped,
  new columns are appended) and `orderedColumns` feeds `columnNames`, the header / row template contexts. The drag
  uses the CDK `DragRef` / `DropListRef` API (`FxColumnDragLists`, one drop list per header `tr`), not the
  `cdkDrag` / `cdkDropList` directives: the drop list cannot be the table host (`CdkDropList` binds the host
  `id`) and the CDK wants the items to be direct children of the list element. `th[fxReorderableColumn]` creates its
  `DragRef` in the constructor but registers in `afterNextRender` (the cell has no parent row before that). Only the
  header moves while dragging; the body follows on drop. Alt + Arrow moves by one data column (RTL flips it), the
  moved header gets the focus back after the render (found by its `data-fx-column` attribute, the cell may be re-created). The announcement counts all header cells, the selection column included ("position 3 of 4" matches what a screen reader walks through).
  Locked columns (`fxReorderableColumnDisabled`) register with the table (`lockColumn`) and are fixed slots like selection / expansion columns in `orderColumns`, keyboard and drag alike (CDK `moveItemInArray` shifts everything in between; `orderColumns` puts the fixed ones back). `columnOrder` is excluded from the `lazyLoad` event. The drag preview is rendered in the header row (`previewContainer: 'parent'`) so table CSS variables apply; the drop list gets its scroll containers (`withScrollableParents`) for auto-scroll. `Alt + Arrow` relies on `preventDefault` of the keydown (Chrome's Back shortcut). The CDK's `cdk-drag-preview` reset lives in
  `@layer cdk-resets`, which beats Tailwind utilities, so the preview classes use `!`.

## Trees (M8)

- **Model:** `FxTreeNode` (`src/lib/tree.ts`, PrimeNG `TreeNode`-shaped) is plain data and is never mutated. A node's key is
  `node.key ?? '#' + path` (e.g. `#0-2`), so index keys cannot collide with app keys. Keyless nodes keep a selection
  only by identity: a re-fetched tree needs `key` on its nodes.
- **Flat rendering:** Tree, TreeSelect (popup is an `fx-tree`) and TreeTable render a flat list of the visible nodes
  (`flattenTree`) with `level` / `posinset` / `setsize`, as `role="tree"` / `role="treegrid"` rows. No `CdkTree`.
  Checkbox state is derived (`tree-check.ts`): a stored parent counts as checked with all descendants, `partial` is
  never stored.
- **Own key handling, not `TreeKeyManager`:** the flat list is rebuilt on every expand / filter change, and RTL and
  type-ahead need own control. `tree-keys.ts` / `tree-table-keys.ts` are pure functions following the APG tree
  pattern (roving focus, one tab stop).
- **`expandedKeys` is a model** (`Record<key, boolean>`), `node.expanded` is only the initial value for keys not in the
  map. Apps replace `node.expanded = true` with `expandedKeys.update(...)`.
- **Filter-time expansion map:** while filtering, ancestors of matches are shown expanded unless the user collapsed
  them during this filter (an explicit `false` wins). This map is not persisted after the filter is cleared.
- **OrganizationChart is different:** a recursive nested `<ul>` / `<li>` list (CSS connector lines), not the flat
  list. No `role="tree"` and no arrow keys (owner decision 2026-11-27): with `selectionMode` each card is a
  `<button>` with `aria-pressed`, Tab moves card to card. Its `expandedKeys` has the inverted default (open unless
  `false`) and only applies with `collapsible`; without it the chart is always fully open.

## Dates and the DatePicker (M6)

- **No date library.** Pure `Date` + `Intl`. Dates are **local dates** (no time zones, no UTC handling); without
  `showTime` a value is a `Date` at local midnight. Comparisons go through small helpers (`sameDay`, `addMonths`
  with end-of-month clamping, by-day `isBefore` / `isAfter`).
- **Format and parse** (`date-pattern.ts`, `date-format.ts`): the default pattern comes from `Intl.DateTimeFormat#formatToParts`
  of the locale; `dateFormat` accepts PrimeNG tokens (`d`, `dd`, `m`, `mm`, `y`, `yy`, `yyyy`; names are not
  supported). Parsing needs the exact number of digit groups, accepts any non-digit separator, 1- or 2-digit day /
  month, 2-digit years as 20xx, rejects impossible dates and letters. Time is 24 h only.
- **Range value is an object** `FxDateRange { start, end }` (`end` is `null` while picking, no value is `null`), not an array.
- **First day of the week:** input `firstDayOfWeek`, then `FxConfig.firstDayOfWeek`, then `Intl.Locale#getWeekInfo`
  (fallback Monday); PrimeNG numbering (0 = Sunday).
- **Popup:** `FxDatePicker` reuses `FxDropdown` from `@flxgde/ui/private` (outside click, Escape, Tab) with
  `matchWidth: false`; the host (input + buttons) is the overlay origin.
- **Table date filter:** matching is by day (time ignored) for `Date`, ISO string (date-only = local day) and
  timestamp cells; a filter value of the wrong shape is no filter (not active, does not filter), see `dateFilterValue`.
- **Signal Forms echo:** `[formField]` writes every changed value back through `writeValue`; the datepicker ignores
  the echo of the `null` it emitted for unparsable text, otherwise the text and the invalid state would vanish.

## Bundle coupling of the table date filter

`fx-table-filter-field` imports the date filter statically, so every table bundles `@flxgde/ui/datepicker` (calendar,
popup). Accepted for now (the library is tree-shaken per app, the apps use tables and datepickers together); a
`@defer` of the date filter would be the fix if a table-only app complains.

## API style

Slim by default: configuration over templates, services for global UI (toast/confirm/dialog – M2),
directives on native elements where possible. The table additionally offers a PrimeNG-like template mode for
complex cases (M4).

## Overlays

- Everything floating uses the CDK's functional APIs (`createOverlayRef`, `createFlexibleConnectedPositionStrategy`,
  `createGlobalPositionStrategy`); the CDK loads its structural overlay CSS itself.
- Global UI is service-based: `FxToast` attaches its container on first use (state in an internal `FxToastStore`
  to avoid a service ↔ component import cycle), `FxDialog` wraps `cdk/dialog`, `FxConfirm` is a dialog.
- Dialogs: the visual surface is applied as `panelClass` (works for any component), `fx-dialog` only adds layout.
  The header id is pushed to the CDK container _and_ set directly, because the container's host binding already ran
  and zoneless apps may not trigger another change detection.
- Template dialogs: `fx-inline-dialog` and `fx-drawer` open an `ng-template` through the internal helper
  `FxTemplateDialog` (`@flxgde/ui/dialog`), which keeps a `visible` model and a cdk `Dialog` in sync (one effect;
  the CDK's `closed` writes `false` back). It always sets the CDK's `disableClose` and implements Escape /
  backdrop dismissal itself, because the CDK ties both to one flag. `FxDialogRef` is provided through the dialog
  injector, so `fx-dialog` works inside the template; projected `<ng-content>` inside the template renders normally.
  The drawer is a `cdk/dialog` with a global position strategy (edge-pinned, `starting:` slide-in) – no custom overlay.
- Dialog initial focus (`FxDialog`, `FxTemplateDialog`, hence inline dialog and drawer): the default `autoFocus` is a
  selector for the first tabbable element inside `[data-fx-dialog-body]` (set by `fx-dialog` and the drawer), so the
  header's close button is skipped. `fxFocusDialogFallback` runs afterwards: if focus is not inside the dialog it
  takes the first tabbable element anywhere in the pane (dialogs without `fx-dialog`), else the dialog container. A
  caller-provided `autoFocus` skips all of this.
- Toast Escape: `FxToastContainer` listens on `document` and closes the newest toast, unless the event is
  `defaultPrevented` or another `.cdk-overlay-pane` exists. Overlays that handle Escape themselves (dialog via CDK,
  popover, dropdown) call `preventDefault()`, because under reduced motion their pane is disposed synchronously and
  the "other pane exists" check alone would miss it.
- Tabs and Stepper (value-based, PrimeNG 21 structure): the root provides a context token (`FX_TABS` / `FX_STEPPER`)
  with the `value` model; tabs, steps and panels `inject()` it instead of wiring `contentChildren` between siblings.
  Lazy content (`fxTabContent` / `fxStepContent`) belongs to its panel through an owner token and the panel filters
  its query by `owner === this` – a plain descendant query would also match templates of nested tab sets. Ids encode
  the value injectively (type prefix + `encodeURIComponent`). Panels are a tab stop (`tabindex=0`, APG). Only the
  list itself scrolls to reveal the active item, never the page, and never on first render. The two entry points
  stay independent (similar code on purpose, no shared base).
- BlockUI in `fullScreen` mode is a CDK overlay with a mask; keyboard focus behind it is not trapped (known limitation,
  same as PrimeNG). Region mode uses `inert` on the content.
- Menus reuse `cdk/menu` (keyboard, typeahead, ARIA) instead of reimplementing it. `fx-menu` items with `items` are
  groups (`role=group`, one level, like `p-menu`); `routerLink` items render `<a cdkMenuItem [routerLink]>`, which only
  needs the router when such an item exists. The item templates are declared _inside_ the `cdkMenu` element, otherwise
  `CdkMenuItem` cannot find the menu stack through the template's declaration injector. Only the root list of a non-tiered menu renders groups;
  every other `items` is a submenu (`tiered`: also at the root). Submenus reuse the same `#menu` template recursively via `cdkMenuTriggerFor` + `cdkMenuTriggerData`;
  it must stay one template that holds `cdkMenu` itself (not wrapped in an `ngTemplateOutlet`), because the CDK passes
  the menu stack through the portal injector, which nested outlet views do not see (the menu then never closes). The CDK caches the first `cdkMenuTriggerData`, so it carries only the index path;
  the children are read lazily from `items()`. Disabled submenu triggers get no `cdkMenuTriggerFor` (the CDK has no
  disabled guard). `FxContextMenuTrigger` hosts the CDK `CdkContextMenuTrigger` (handles `contextmenu`, which browsers
  also fire for Shift+F10 / the menu key) and passes `menuData: { tiered: true }` (read by the root of the menu template), so
  the same `fx-menu` stays untiered for `[fxMenuTrigger]`. `CdkContextMenuTrigger` never restores focus (the regular
  `CdkMenuTrigger` does), so the directive refocuses its host when focus was inside the menu as it closed (Escape,
  command), not after a click elsewhere. A non-focusable host gets `tabindex="0"` so Shift+F10 / the menu key reach it.
- Placements (`FxPlacement`) map to CDK positions with the opposite side as fallback (`fxConnectedPositions`).
- Enter animations use Tailwind's `starting:` variant (`@starting-style`), no animation package.
- The table filter panel (`filterDisplay="panel"`) is deliberately **not** an overlay: no CDK overlay, no viewport
  positioning. `fx-table` wraps the scroll container and the panel in a `relative` box, the panel is
  `absolute inset-y-0 start-0` inside it (so the horizontal scroll container cannot clip it and the paginator stays
  free); the toggle and caption stay above the box and visible. Not modal: no backdrop, no focus trap, outside click
  keeps it open. Controls are shared with the header popover through `fx-table-filter-field`.
- The built-in `filter: 'options'` is one component, `fx-table-options-filter` (checkbox list, optional search), used by
  `fx-table-filter-field`, so popover and panel render the same list. Labels, values and equality come from the core
  option helpers (`optionLabel`, `optionValue`, `fxEquals` with `dataKey`, `filterOptions`), nothing is duplicated.
  The filter value is the array of option VALUES with match mode `in`; an empty array is no filter (`isFilterActive`).
  The search field appears from `OPTIONS_FILTER_SEARCH_THRESHOLD` (8) options on.

## Bundle size

Core code must not import from big CDK entry points. Example: `injectId` uses its own counter instead of the CDK's
`_IdGenerator`, because `@angular/cdk/a11y` is shared with the overlays and esbuild would otherwise move the whole
a11y chunk into the initial bundle of every app that renders a single form control.

## Docs search (showcase only)

The showcase search uses `@flxgde/gigamenu` as a **devDependency of the showcase only**; `@flxgde/ui` neither imports
it nor depends on it. `scripts/build-search-index.mjs` generates `projects/showcase/public/search-index.json` on every
`npm start` / `npm run build` (git-ignored). It holds pages, sections (demo / API titles) and API members, served to
gigamenu by one provider (`registerProvider('docs', …)`): `search/search-rank.ts` ranks the hits (label match,
then page before section before API member, then index order) – gigamenu's own filter keeps registration order. An
empty query shows the first index entries. PrimeNG names from `docs/MIGRATION.md` are keywords ("p-table" finds Table).
Gigamenu is themed through its `--gm-*` variables, mapped to our `--fx-*` tokens.

Known limitations:

- API hits jump to the group (Inputs, Outputs, …) of the API table, not to the row.
- Sections have no category of their own (they share the list with pages and API members).
- `ng serve` run directly does not regenerate the index; run `npm run search-index` first.

## Showcase examples

Each demo is one self-contained `*.example.ts` component. The page imports the component class (it is part of the
page's lazy chunk); only the **source text** is an asset. `angular.json` has one asset entry per page that copies
`pages/<page>/examples/*.example.ts` to `examples/<page>/`, and `ScDemo` fetches the file when its `TS` tab is opened
(`ScExampleSource`, cached per path). The code shown is the file that runs, so it cannot drift, and nothing is
generated. Asset entries (instead of a copy script into `public/`) keep live updates in the dev server; the price is
one entry per page and a dev server restart when one is added. `scripts/check-examples.mjs` checks at build time that
page templates, example files and asset entries match.

## Showcase layout

Decisions behind the responsive docs (details in `docs/CONVENTIONS.md` → Showcase):

- **Page tabs are links** (`?tab=api`), not `role=tab`: the state lives in the URL, search can target it, and there is
  no tab widget to keep in sync. Inactive sections hide with `display: none` instead of `@if`, so demo state (open
  code tab, form values) survives a tab switch.
- **Split view uses `matchMedia`** (`min-width: 96rem`) instead of CSS only, because the code tabs differ in split
  mode (no Preview tab) and the code is fetched right away.
- **The API grid reacts to its container** (container query), not the viewport: the same markup is a stacked card
  in narrow cards and a grid row in wide ones, independent of sidebar and TOC widths.
- **Sticky columns sit outside `sc-demo`**: the demo card has `overflow-hidden`, which would become the sticky
  scroll container (theme designer preview).

## Agent docs

The npm package ships markdown for AI agents, announced in `projects/ui/package.json` under the `flxgde` key
(`bestPractices`, `docs`; modelled on Angular's `angular` key). `projects/ui/resources/best-practices.md` is hand-written
and copied by the ng-package `assets`. Component and guide pages are generated at build time from the showcase into
`dist/ui/resources/` and not committed, see `docs/plans/agent-docs.md`; hand-written guides in
`projects/ui/resources/guides/*.md` (the migration guide) are merged into the output by the same script. The same generator run renders once and also
writes `projects/showcase/public/llms.txt` + `llms/**` (git-ignored), so the showcase serves `/llms.txt` and
`/llms/{best-practices,components/*,guides/*}.md`. It runs in `prestart` / `prebuild`, needs no `dist/`, and writes
`dist/ui/resources` only when `dist/ui` exists (`build:ui`). See `docs/plans/llms-docs.md`.

## Theme designer (showcase only)

`pages/theme-designer` edits the `--fx-*` tokens live; no library code. Overrides live in one
`<style id="fx-theme-designer">` element (written with `!important`, so it beats the Theme menu's accent preset and radius variables; the light block uses
`:root:not(.dark, [data-theme='dark'])` so it cannot leak into a dark root, in the export too) and in
`localStorage`. Defaults are read with `getComputedStyle` from hidden `light` / `dark` probe elements, only the token
list (`THEME_TOKENS`) is a copy; `scripts/check-theme-tokens.mjs` fails the build when it and `theme.css` differ.
Tokens that `theme.css` does not declare but reads with a fallback (`var(--fx-x, …)`, also in `projects/ui/**/*.ts`
for the severity tokens) or that `themes/*.css` set (`--fx-<severity>-text`, `-shade`, `--fx-button-radius`) form the
"Optional overrides" group (`optional-tokens.ts`, literal `OPTIONAL_NAMES` list). They are empty unless a preset or the
user pins them: the row shows the derived value as placeholder. The check requires every such token to be declared
or optional, optional ones to be read or set somewhere and not declared, and the `-text` mix percentages to match
theme.css. Per-component hooks (`--fx-card-radius`, …) are intentionally not covered.
Mode-independent tokens (lengths, motion, typography hooks) form a third `shared` set, written as one block
covering `:root`, `.light`, `.dark` and both `[data-theme]` values; it sets tokens disjoint from the mode blocks, and
the unlayered rules beat the layered library presets (`!important` only in the live style). Overridden
`--fx-duration*` tokens also get a `prefers-reduced-motion` block setting them to `0ms`.
The page is skipped by the agent docs generator.

## Migration schematic

`ng generate @flxgde/ui:primeng-migration` (plan: `docs/plans/primeng-migration.md`, user docs: MIGRATION.md →
"Automatic migration") lives **inside** the package like the schematics of `@angular/cdk`: `projects/ui/schematics/`
is no entry point (no `ng-package.json`), it is excluded from `tsconfig.lib.json` and from `ng test ui`, and nothing in
library code may import it. It is compiled to CommonJS by `scripts/build-schematics.mjs` (part of `build:ui`) into
`dist/ui/schematics`; `projects/ui/package.json` points to it with `"schematics"`. The tarball grows by a few KB, app
bundles not. `@angular-devkit/*`, `typescript` and `@angular/compiler` come from the consumer's Angular CLI / app (not
declared, as in CDK); the compiler is ESM and loaded with a real dynamic `import()`.

Layout of `schematics/primeng-migration/`: `mapping/` (data tables, one file per kind: modules, components, symbols,
elements, attributes, inputs, outputs, values, templates, todos, service-todos; `scripts/check-migration-mapping.mjs`
checks them against the built library and MIGRATION.md), `ts/` (imports, decorator arrays, type references, inline
templates, service calls), `template/` (Angular template parser, edits at source spans), `theme/` (`providePrimeNG`,
global stylesheet), `report/` (the result object, Markdown rendering, open-TODO scan). All rewriters only compute text
edits (`Edit { pos, length, text }`) that `UpdateRecorder` applies, so the user's formatting is kept; nothing prints
an AST. Every rewriter returns `rewrites` per kind (`Rewrites`) and a TODO count; `index.ts` collects them in one
`MigrationReport`, so a file touched by several steps (e.g. `app.config.ts`: imports and provider) is counted once.
The run logs a one-line summary and warnings and writes `flxg-migration-report.md` to the workspace root (option
`report`, default on; skipped when nothing changed and no TODO is open). The report is never read by the migration, so
a second run leaves all source files unchanged (idempotency is tested per step).

Every `.html` file under `path` is migrated, whether or not a component references it (orphan files included); a
`templateUrl` that points elsewhere only gets a TODO. Elements inside `i18n` messages are never renamed (the message id
depends on tag names) – the host gets a TODO instead. The Angular CLI formats every file a schematic writes with
prettier when it is installed (no flag), so output is prettier-formatted; the specs run with plain Vitest
(`npm run test:schematics`): the schematic engine only `require`s JS, so a global setup compiles the schematics to
`tmp/schematics` first (emptied on every build, like `dist/ui/schematics`). Fixtures under
`schematics/primeng-migration/testing/sample-app` (one usage of every MIGRATION.md component row) are not compiled,
linted or formatted; the golden output `sample-app.migrated` (including the report) is regenerated with
`UPDATE_GOLDEN=1` and reviewed by hand. Unknown inputs / outputs of migrated elements (`template/unknown-bindings.ts`) are checked against
`mapping/fx-api.generated.ts`, the template names of every element selector of the library. `scripts/build-schematic-api.mjs`
generates it with the TypeScript parser (no type checker: members are recognised by their `input()` / `model()` /
`output()` call; aliases, `model` → `<name>Change`, base classes and exposed `hostDirectives` are resolved), runs at
the start of `build-schematics.mjs`, and the committed file is checked for freshness by `npm run lint`
(`check-migration-mapping.mjs` runs it with `--check`). The agent guide `resources/guides/migration.md` is hand-written;
`scripts/build-agent-docs.mjs` merges `projects/ui/resources/guides/*.md` into the generated guides and indexes.

## Global config

`provideFxUi()` sets defaults (control size, locale, UI labels). Everything works without it.
