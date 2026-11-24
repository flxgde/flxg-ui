# Roadmap

Status of @flxg/ui. Tick items off when done (lint + tests + build + showcase page + MIGRATION row).

## Next steps

1. Owner review of M3 and M4 (open questions at the end of `docs/plans/M3.md` and `docs/plans/M4.md`). The M4 pages
   (Select, MultiSelect, Listbox, SelectButton, Forms integration) were **not** checked in a browser yet.
2. Refine the app scan: the first grep cut tag names at the first capital letter (`<p-sort` = `sortIcon`, `<p-column` =
   `columnFilter`, …). Needed before M5/M6: which Table features (lazy, paginator, selection, scroll, filters,
   row expansion, …) and which DatePicker modes (range, time, month view, inline, …) the app uses.
3. Plan M5 (Table) once the refined app scan is done.

## M0 – Workspace ✅

- [x] Angular 21 toolchain, library `projects/ui` + showcase `projects/showcase`
- [x] Theme tokens (`theme.css`), Tailwind 4 mapping, dark mode
- [x] `FxFormControl` base (signals + CVA), `provideFxUi()`
- [x] ESLint, CI (lint, test, build, publish on tag), docs
- [x] Showcase: table of contents per page

## M1 – Foundation ✅

- [x] button (`fxButton`), input (`fxInput`), checkbox, radio (group), toggle
- [x] tag, badge, spinner, card, panel

## M2 – Overlays (global via services) ✅

- [x] Toast service + container (`FxToast`, auto-attached via CDK overlay, LiveAnnouncer)
- [x] Confirm service → `Promise<boolean>` (`FxConfirm`)
- [x] Dialog service (`FxDialog`, `cdk/dialog`) → `FxDialogRef` (`closed` promise, `result` signal), `fx-dialog` layout
- [x] `fxTooltip` directive (AriaDescriber)
- [x] Popover (`fx-popover` + `[fxPopoverTrigger]`)
- [x] Menu (`fx-menu` + `[fxMenuTrigger]` on `cdk/menu`)

## App scan (2026-11-24)

Used in the app, by number of tags/imports. Not used at all: AutoComplete, InputNumber, Popover (already built).

- Already covered: Button (161), DynamicDialog (29), Tooltip (18), ToggleSwitch, Checkbox, RadioButton, Spinner,
  Panel, Tag, Badge, Toast, ConfirmDialog, Menu
- Big: Table (31 + sortIcon 27 + columnFilter 26), DatePicker (~24), Select (17), MultiSelect (~21)
- Small but frequent: Message (73), Skeleton (47), IconField/InputIcon (14), Divider (13), FloatLabel (12),
  inline `<p-dialog>` (12), BlockUI (8)
- Rare: Stepper (5 files), Tabs (4), Avatar, Chip, MeterGroup, Drawer, InputGroup, Slider, Listbox, SelectButton,
  Tree, TreeTable, TreeSelect, OrganizationChart, Timeline, Inplace, Breadcrumb, IftaLabel, OverlayBadge,
  `pAutoFocus`, Chart

## M3 – Quick wins (small, high usage) ✅

Plan: `docs/plans/M3.md`.

- [x] Field contract in the core (`filled` / `focused` / `invalid` / `disabled`), implemented by `fxInput` and
      `FxFormControl`
- [x] Severity icons + colors shared by Message and Toast
- [x] Message (inline, severities, closable)
- [x] Skeleton
- [x] Divider
- [x] IconField / InputIcon (icon inside `fxInput`), InputGroup + addon
- [x] FloatLabel / IftaLabel
- [x] BlockUI (block a region or the page)
- [x] Avatar, Chip, MeterGroup, `fxBadge` overlay directive (OverlayBadge)

## M4 – Selection ✅

Plan: `docs/plans/M4.md`.

- [x] Decide: `@angular/aria` or CDK as the base of the option list → CDK (see ARCHITECTURE.md)
- [x] Core: option helpers (accessors, deep equality / `dataKey`, filtering), new labels
- [x] `@flxg/ui/scrolling` (`keepIndexInView`) – shared virtual scroll helper, also for the table
- [x] `@flxg/ui/listbox`: option list (keyboard on data, filter = the autocomplete, virtual scroll), Listbox, dropdown overlay
- [x] Select, MultiSelect incl. option groups and removable chips (no standalone AutoComplete)
- [x] SelectButton
- [x] Select + MultiSelect in all four forms integrations

## M5 – Table (`cdk/table`)

- [ ] Config mode: `[columns]`, `fxCell` overrides
- [ ] Template mode: `fxTableHeader` / `fxTableRow`
- [ ] Sorting (sortIcon), column filters (columnFilter), `state` model, lazy mode (used in the app)
- [ ] Virtual scroll (used in the app) with the shared approach from M4 (`@flxg/ui/scrolling`, data-index navigation)
- [ ] Selection (pure helpers on the value, like M4), paginator, empty/loading templates (Skeleton) – scope after the refined scan

## M6 – DatePicker

- [ ] Calendar grid, Intl localization; modes (range, time, …) after the refined scan

## M7 – Navigation & layout

- [ ] Stepper, Tabs
- [ ] Inline dialog (`<p-dialog [(visible)]>`, 12 uses) – see open question
- [ ] Drawer, Breadcrumb, Timeline, Inplace, Slider

## M8 – Trees (rare, large)

- [ ] Tree, TreeTable, TreeSelect, OrganizationChart – decide per component: build, simplify or replace

## Not planned

- Chart (`<p-chart>`) is a thin Chart.js wrapper – use Chart.js directly in the app
- `pAutoFocus` – native `autofocus` / `cdkTrapFocus` auto-capture; a tiny directive only if needed

## Open TODOs

- [x] Scan the consumer app for actually used PrimeNG components/features and adjust the milestones
- [x] Verify the Signal Forms `[formField]` integration (contract test + showcase example)
- [ ] Precompiled CSS build for apps without Tailwind (optional)
- [ ] Register npm scope `@flxg`, first publish (`0.x`) – name `@flxg/ui` was still free on npm
- [ ] Visual check of the remaining showcase pages in a browser (checked so far: tooltip, menu and all M3 pages;
      the older pages from M0–M2, the Forms integration page and all M4 pages – incl. virtual scroll – are unchecked)
- [ ] Chip: focus is lost after removing a chip by keyboard – decide whether the chip or the parent should move focus
- [ ] Float label for textareas and later for DatePicker (currently single-line fields; Select / MultiSelect work)
- [ ] Menu: submenus, `routerLink` items, context menu trigger
- [ ] Toast: exit animation, pause on hover, custom content template
- [ ] Optional facade service bundling toast/confirm/dialog (`inject(FxOverlay)`) – only if it proves useful
- [ ] Signal Forms: switch boolean controls to `checked` / the pure signal contract once Angular 21 support is dropped

## Known limitations

- `fxInput` uses `fxSize` instead of `size` (native `size` attribute on `<input>`).
- Severity colors are fixed to six intents; custom intents need a CSS override of an existing one.
