# M8 follow-ups: implementation plan

Status: done (2026-11-27), steps 1–4 merged; browser check open. Written for `milestone-implementer`, one step per run. "How to work" of
`docs/plans/M3.md` applies (steps in order, one commit per step, only the listed tests, each test must fail without
its feature, browser check when Chrome is connected, stop and report instead of guessing).

## Decisions (owner, 2026-11-27)

- **TreeSelect checkbox display:** the trigger shows only the top-most fully checked nodes (a fully checked parent
  stands for its subtree). The value (`node[]`) is unchanged and still holds every checked node.
- **TreeTable `(nodeSelect)` in checkbox mode** reports only the clicked row (like fx-tree). No change, document it.
- **Sticky filter** in the TreeSelect popup: the search field stays on top while the tree scrolls.
- **Shared code** of Tree and TreeTable is merged (key handling, checkbox look, table styles).
- **Generic invalid border** for all form controls via `FxFormControl` instead of the per-component
  `ng-invalid.ng-touched` selector list in `projects/ui/listbox/dropdown.styles.ts`.
- Not now: removing chips by keyboard (stays an open TODO in ROADMAP).

## Steps

### Step 1 – TreeSelect display + sticky filter

- Trigger label / chips: compute "top-most checked" from `checkStates` (`projects/ui/src/lib/tree-check.ts`): a
  node is shown when it is `checked` and its parent is not `checked`. Only in `checkbox` mode; `multiple` shows all.
- Sticky filter: the filter field of `fx-tree` (`projects/ui/tree/tree.html`) gets `position: sticky; top: 0` with
  the panel background when the tree is `plain` inside a scrolling popup – or move the scroll container so only
  the tree rows scroll. Pick the variant that needs no change of `FxDropdown`.
- API rows / JSDoc / MIGRATION note (display differs from PrimeNG if PrimeNG lists every node – check
  https://primeng.dev/llms/components/treeselect.md). TreeTable: JSDoc + API row of `(nodeSelect)` say "the clicked
  row only, also in checkbox mode".
- Test: checkbox mode, check a parent → trigger text shows only the parent, value holds parent + children.

### Step 2 – Shared tree building blocks

- Key handling: `projects/ui/tree/tree-keys.ts` and `projects/ui/tree-table/tree-table-keys.ts` → one pure helper
  (keep it in `@flxg/ui/tree` as a building block, or move to `projects/ui/src/lib/` if TreeTable must not depend on
  the tree entry point – decide by import direction, report it). Type-ahead stays tree-only.
- Checkbox look: TreeTable uses `fx-checkbox` with `tabindex=-1`, Tree a decorative span with `CHECKBOX_BOX`
  (`projects/ui/checkbox/checkbox.styles.ts`). Keep both mechanisms (Tree rows must not contain an input), but make
  sure both render the same box (TreeTable may switch to the span + `aria-checked` is **not** allowed on `row` –
  keep `fx-checkbox` there). Only remove duplication that is real.
- Table styles: `projects/ui/tree-table/tree-table.styles.ts` copies `projects/ui/table/table.styles.ts`. Export the
  constants from `@flxg/ui/table` as building blocks (JSDoc "Building block for flxg table components") and import
  them in the tree table.
- No new tests; existing tests must stay green (they cover the behavior).

### Step 3 – Generic invalid state of form controls

- Today: `FxFormControl.errorState` = `invalid() && touched()`; for `ngModel` / reactive forms nobody sets `invalid`,
  so the red border comes from `[fx-select.ng-invalid.ng-touched_&]`-style selectors listed per component in
  `dropdown.styles.ts`, and `aria-invalid` is missing.
- Target: `FxFormControl` reads the `NgControl` state (if present, via `inject(NgControl, { optional: true, self:
true })` – beware of the value-accessor cycle, check how `provideFxValueAccessor` works) and signal forms state,
  and exposes one `errorState` signal that drives `aria-invalid` and one host attribute (e.g. `data-fx-invalid`).
  Styles use that attribute instead of per-component selectors. Remove the selector list.
- Check every control built on `FxFormControl` (select, multiselect, tree-select, datepicker, checkbox, radio,
  toggle, input-like directives) – the look must not change for signal forms.
- Tests: one test per form API (ngModel, reactive) that an invalid + touched control has `aria-invalid="true"`.
  Update ARCHITECTURE (form controls section).

### Step 4 – Browser check findings (2026-11-27)

- OrganizationChart: below the collapse toggle only a few px of connector remain visible (the 20px toggle sits on
  the 12px stub), and `--fx-border` is very light – a single child looks unconnected. Make the vertical gap larger
  (e.g. `pt-4` on the children list + matching stub height) and consider `--fx-border-strong` as the default of
  `--fx-org-chart-line`. Check in light and dark.
- Tree showcase lazy demo: loaded children repeat the parent's names (Archive > Alpha > Alpha, Beta, Gamma) – use
  distinct demo labels.
- Not yet checked in the browser: dark mode of tree / tree-table / organization-chart, RTL, tree-select disabled and
  inside a dialog, 1280 / 1920 widths, /button after a shared radius change.

## Open questions

- (Step 1) PrimeNG docs do not state which nodes the checkbox trigger lists, so the MIGRATION note says so. Sticky filter
  is done in `tree.html` (sticky + background) with no change to `FxDropdown`; only the browser check is open.
- (Step 2) The tree table now uses `treeKeyAction` from `@flxg/ui/tree`, so `*` (expand all siblings) also works there
  (APG treegrid allows it); arrow keys that do nothing call `preventDefault` there too (same as the tree). Only the visual check of
  the checkbox look (tree vs tree-table, light/dark) is open.
