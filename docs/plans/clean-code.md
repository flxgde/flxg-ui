# Clean code (full-project review 2026-11-29, findings C2–C20): implementation plan

Status: done (2026-11-29) – steps 1–4 (9345e4e, e052688, 02b1c8f, 4b52514), each with a review fix commit. Written for `milestone-implementer`, one step per run. "How to work" of `docs/plans/M3.md`
applies (steps in order, one commit per step, stop and report instead of guessing).

Pure refactoring: **no behavior change, no public API change** (component selectors, documented inputs/outputs,
`provideFxUi`, MIGRATION mapping). Existing tests are the safety net; they must pass unchanged except for renamed
internal outputs (step 3). New tests only for new pure helpers. The public-API cut (review C1) is a separate task –
new core helpers are exported from `projects/ui/src/public-api.ts` like the existing building blocks (secondary
entry points import from `@flxg/ui`) with the JSDoc line "Building block, not part of the documented API.".

## Decisions (owner, 2026-11-29)

- **Output naming:** events in the past tense (`selected`, `closed`, `removed`, `toggled`, `expanded`), model pairs
  as `<name>Change` via `model()`. A request to the parent (the child cannot close itself) is `closeRequested`.
  Public PrimeNG-mapped names stay (`nodeSelect`, `nodeExpand`, `valueChange`, …) – the rule applies to new outputs
  and to the internal building blocks renamed in step 3.
- **Table inheritance:** only a layer diagram in ARCHITECTURE.md, no restructuring. Composition stays a ROADMAP TODO.

## Step 1 – Core helpers instead of copies

Put each helper in its own file under `projects/ui/src/lib/` (CONVENTIONS: one concern per file), export it from
`public-api.ts`, add a small pure spec per helper, then replace every copy listed:

- **Dotted path read:** keep `getPath` (`src/lib/option.ts:20`, move it to `src/lib/path.ts` if `option.ts` then
  reads better). Replace `resolveField` (`table/table-field.ts:2`, keep `assignField` there) and `readField`
  (`tree-table/tree-table-selection.ts:17`); update their imports/callers.
- **Injective id fragment:** `fxIdFragment(value: string | number)` from `stepper/step-ids.ts:7-10` (keep the JSDoc);
  use it in `stepper/step-ids.ts` and `tabs/tabs.ts:65-68` (`sanitize`).
- **Placeholder format:** `fxFormat(template, values: readonly unknown[] | Record<string, unknown>)` replacing `{0}`,
  `{1}`, … and `{name}`; unknown placeholders stay as they are (current behavior of `table/table-page.ts:30`). Use it
  in `table/table-page.ts:30`, `multiselect/multiselect.utils.ts:19`, `table/table-column-filter.ts:43`,
  `table/table-filter-label.ts:3`, `table/table-paginator.ts:54`, `table/table-column-reorder.ts:151-153`. Note:
  `String.replace('{0}', …)` replaces only the first match – `fxFormat` replaces all; no current label repeats a
  placeholder, so this is no visible change (check `src/lib/config.ts` labels).
- **Dev warnings:** `fxDevWarn(scope: string, message: string)` → `console.warn(`[fx-${scope}] ${message}`)` only when
  `isDevMode()`. One prefix style `[fx-…]`. Replace all `console.warn` in `projects/ui` outside specs:
  `src/lib/tree.ts:70` (also drop the `typeof ngDevMode` guard at :67 for `isDevMode()`), `datepicker/date-pattern.ts:54`,
  `datepicker/datepicker-inputs.ts:84`, `stepper/stepper.ts:63`, `table/table-scroll.ts:57`,
  `table/table-source.ts:92,108`, `table/table-column-editor.ts:53`, `table/table-column-reorder.ts:67`,
  `tree/tree-dev.ts:6`. Keep existing "warn once" logic where it exists (e.g. `warnedKeys` in `src/lib/tree.ts`).
  Specs that spy on `console.warn` must keep passing; adjust only an expected prefix string if one is asserted.
- **Focusable selectors:** one `FX_FOCUSABLE` (tabbable candidates:
  `a[href], button, input:not([type=hidden]), select, textarea, [contenteditable], [tabindex]` with
  `:not([disabled], [tabindex="-1"])`) for `popover/popover.ts:31`, `message/message-focus.ts:1`,
  `inplace/inplace.ts:20`, `dialog/dialog-focus.ts:4` (`TABBABLE`). Check each caller's filtering afterwards (e.g.
  `isUsable` in `message-focus.ts`) – the union must not change which element gets the focus in the existing tests.
  `menu/context-menu-trigger.ts:6` asks a different question ("is the event target an interactive element", it
  includes `[tabindex]` without exclusion and `summary`): keep it as its own named constant
  `INTERACTIVE` with a one-line comment, do not merge.

## Step 2 – Shared dropdown trigger (Select, MultiSelect, TreeSelect)

`listbox/dropdown-control.ts` (Select/MultiSelect, via `FxOptionsControl`) and `tree-select/tree-select.ts` (directly
on `FxFormControl`) duplicate the trigger logic: `trigger`/`panel` view queries, `FxDropdown`, `isOpen`,
`panelClass`, `chevron`, `focused`, `toggle`, `open`, `handleBlur`, `afterClose`, `hostClasses`, `triggerClasses`,
`OPEN_KEYS` + closed-state `handleKeydown` (also in `select/select.ts:16,57` and `multiselect/multiselect.ts:17,93`).

A shared base class does not fit (`FxOptionsControl` is also the base of `FxListbox`, which has no popup), so use
**composition**, like `FxDropdown` itself:

- New `listbox/dropdown-trigger.ts`: class `FxDropdownTrigger` (plain class, built in a field initializer with the
  injector and callbacks) owning `FxDropdown`, `isOpen`, `toggle()`, `open(afterOpen: () => void)`, `close()`,
  `handleClosedKeydown(event): boolean` (opens on `OPEN_KEYS`, returns whether it handled the key) and the close
  handling (`markTouched`, focus back to the trigger unless the reason is `outside`, plus an optional `onClosed`
  hook – Select/MultiSelect reset `query` there).
- Pure helpers for the classes next to the styles (`listbox/dropdown.styles.ts`):
  `dropdownHostClasses(fluid)` and `dropdownTriggerClasses(size, extra = '')`.
- `FxDropdownControl` and `FxTreeSelect` use it; Select/MultiSelect `handleKeydown` become
  `if (this.isOpen()) this.optionList()?.handleKeydown(event); else this.dropdown.handleClosedKeydown(event);`
  (or the same moved into `FxDropdownControl` once, if both are identical – they are: check and dedupe).
- `clearVisible` stays per component (the condition differs: selected item / selected nodes / date) – do not merge.
- Inputs stay where they are (they are documented API per component); only private/protected members move.
- Datepicker also uses `FxDropdown` but has a different trigger (an input): leave it alone.
- Afterwards `tree-select.ts` must be clearly under 150 lines (it is at the limit now). Existing select,
  multiselect, tree-select and datepicker specs must pass unchanged.

## Step 3 – Naming rule, table cleanups, small code smells

- **CONVENTIONS.md:** add the output naming rule from "Decisions" (short section under the signals/API rules).
- **Rename internal outputs** (building blocks, not documented API – update templates that bind them, specs,
  and regenerate `schematics/primeng-migration/mapping/fx-api.generated.ts` via the lint step):
  `listbox/option.ts:46` `chosen` → `selected`; `tree/tree-node.ts:55` `chosen` → `selected`;
  `datepicker/calendar-cells.ts:33` `picked` → `selected`; `datepicker/calendar-day-grid.ts:44` `pick` →
  `selected`; `toast/toast-item.ts:25` `dismiss` → `closeRequested`; `table/table-filter-field.ts:41`
  `closeRequest` → `closeRequested`. If a rename collides with an existing input/output of the same name on that
  component (e.g. `selected` as an input), use `<noun>Selected` (`daySelected`) and report it. `datepicker/calendar.ts:74`
  `selected` already follows the rule.
- **Table filter value pairs → `model()`:** `table/table-column-filter.ts:39`, `table-date-filter.ts:39`,
  `table-filter-field.ts:39`, `table-options-filter.ts:34` have `value` input + `valueChange` output; make them one
  `value = model(…)`. Bindings `[value]` + `(valueChange)` keep working; check that the component never needs the
  input to stay untouched (with `model()` it now writes its own value – if a filter relies on the parent echoing the
  value back, keep the input/output pair and report why).
- **`aria-sort` once:** `table/table-template.ts:120-124` and `table/table-sortable.ts:33-36` → one pure function in
  `table/table-sort.ts` (or its own file if that one is near the limit).
- **`table/table.ts`:** `editorContext` / `context` (161-168) identical except the type → one generic helper;
  `Math.max(1, this.loadingRows()) || 1` (:120) → a readable form (e.g. `Number.isFinite(n) && n > 0 ? n : 1`) or a
  `numberAttribute` transform with fallback on the input.
- **Non-null assertions:** `table/table-sort.ts:102` (`order: order!` – restructure so `cycle` returns a non-optional
  order where it is called), `table/table-filter.ts:119` (`filters![column.field]` – narrow first).
- **Magic numbers → named constants** next to their use: `table/table-scroll.ts:31-36` (42, row height),
  `listbox/options-control.ts:47` + `listbox/option-list.ts:88` (36, option height – one shared constant, also the
  `NaN` fallback the table has, review B8), `withViewportMargin(8)` in `listbox/dropdown.ts:46` and
  `popover/popover.ts:105` (one `FX_VIEWPORT_MARGIN` in `src/lib/overlay.ts`).

## Step 4 – Dead code, types, docs, showcase copy feedback

- **Dead code / exports:** remove `startOfMonth` (`datepicker/date-utils.ts:41`, unused). Drop `export` where only
  the own file uses a symbol: `tree/tree-keys.ts` `typeaheadTarget`, `table/table-sort.ts` `FxSortClick`,
  style constants in `*.styles.ts` (`SLIDER_*`, `TABLE_CAPTION`, `TABLE_DETAIL*`, `TABLE_SORT_*`, `TABLE_TOOLBAR`, …).
  Grep across `projects/` (showcase and schematics too) before removing an `export`; keep it when anything imports it.
- **Types into type files** (CONVENTIONS): `FxSelectionMode` (`table/table-selection.ts:8`),
  `FxDropdownCloseReason` (`listbox/dropdown.ts`), `FxTemplateDialogConfig` (`dialog/template-dialog.ts`) → the
  entry point's `*.types.ts` (create it if missing); re-export so imports keep working.
- **Latch effects** (C15): `tabs/tabpanel.ts:61-63` and `stepper/step-panel.ts:81-83` set `activated` in an effect.
  Replace with a `linkedSignal`/`computed` latch if it keeps the behavior (once true, stays true); if not cleanly
  possible, leave it and report.
- **Files at the limit:** after steps 1–3, re-measure `tree/tree.ts`, `listbox/option-list.ts`, `slider/slider.ts`,
  `datepicker/calendar.ts`, `src/lib/config.ts`, `showcase/src/app/theme-presets.ts`. Split only where a natural
  seam exists (e.g. key handling out of `tree.ts`); report the ones left at ≥ 145 lines and why.
- **ARCHITECTURE.md:** table layer diagram (FxTable → FxTableScroll → FxTableTemplate → FxTableEditing →
  FxTableExpansion → FxTableSelection → FxTableFilterDisplay → FxTableColumnOrder → FxTableData → FxTableSource) with
  one line of responsibility per layer; fix the TreeSelect sentence (around lines 215-216: TreeSelect uses `FxTree`,
  not the option list); note `tslib` as the allowed runtime dependency (`importHelpers: true`); document the new core
  helpers and `FxDropdownTrigger` in the building-block section.
- **Showcase copy feedback** (C8): `shared/demo.ts`, `shared/page-markdown.ts`, `pages/theme-designer/theme-export.ts`
  each keep a "copied" signal + timer + cleanup. Extract one small helper (e.g. `copyFeedback(durationMs)` in
  `shared/copy-feedback.ts` returning `{ copied, show() }`, cleanup via `DestroyRef`) and use it in all three.
- ROADMAP: add the TODO "table: composition instead of the 9-layer inheritance" (main session does this).

## Open questions

(Implementer: add questions here instead of guessing.)

- Step 3: `tree-node` already has a `selected` input, so its output is `nodeSelected` (not `selected`).
- Step 3: `virtualScrollItemSize` of the internal `FxOptionList` is a plain `input(FX_OPTION_ITEM_SIZE)` (no
  transform, file limit); the documented inputs on Listbox/Select/MultiSelect use `fxItemSizeAttribute`, so garbage
  values fall back to 36 / 42 there.
  - Main session (2026-11-29): accepted – parents always pass the transformed number; the fallback on the
    documented inputs is the planned B8 fix (before: `0` / garbage gave 0 px / `NaN` rows), documented in the JSDoc.
- Step 4: `tree/tree.ts` (150 lines), `slider.ts`, `option-list.ts`, `calendar.ts` (149), `config.ts` (148),
  `theme-presets.ts` (148) stay at the limit: no natural seam (tree state, key handling and expansion share
  `flat` / `activeKey` / `tabKey`; splitting would only move signals around).
- Step 4: the latch in `tabpanel.ts` / `step-panel.ts` is now `linkedSignal` (source `active`). It is lazy: if a panel
  was active and inactive again before `activated()` was ever read (only read inside `@if (lazy())`), it starts
  `false`. Reachable (lazy content added after the activation) – reverted, see below.
- Step 4: `export` was dropped from `table.styles.ts` / `dropdown.styles.ts` constants and `table-sort` /
  `table-options-filter` symbols, which are barrel-exported with `export *` from their entry points; nothing in
  `projects/` imported them, but they disappear from the (undocumented) package surface.
- Main session (review of step 4): the `linkedSignal` latch was reverted to the effect – the template reads
  `activated()` only when lazy content exists, so a lazy latch missed an activation before the `fxTabContent` /
  step content appeared. `FxSortClick` stays exported (it is in the public `nextSortMeta` signature).
