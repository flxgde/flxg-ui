# Table: cell editing and column reorder: implementation plan

Status: done 2026-11-27 (all 4 steps reviewed; open: Alt+ArrowLeft vs. Chrome Back on a real key press). Written for `milestone-implementer`, one step per run, steps in order (they share the
table files, so no parallel worktrees). Read `CLAUDE.md`, `docs/CONVENTIONS.md`, `docs/TESTING.md`,
`docs/ARCHITECTURE.md` (table section), `docs/plans/M5.md` and `docs/plans/M3.md` ("How to work" applies: one commit
per step, only the listed tests, each test must fail without its feature, stop and report instead of guessing).

ROADMAP item: "Table: inline editing (`pEditableColumn`, 7× in the app) and column reorder (`pReorderableColumn`,
4×)". The owner wants both before the first 0.x release so the app migration does not lose features.

PrimeNG 21 API (checked by the main session in the `primeng@21.1.10` typings):

- `td [pEditableColumn]="row"` (input alias `data`), `pEditableColumnField` (`field`), `pEditableColumnRowIndex`
  (`rowIndex`), `pEditableColumnDisabled`, `pFocusCellSelector`; inside `<p-cellEditor>` with `<ng-template #input>`
  and `<ng-template #output>` (older: `pTemplate="input"` / `"output"`). Table: `editMode` (`cell` default / `row`),
  outputs `(onEditInit)`, `(onEditComplete)`, `(onEditCancel)` (event `{ field, data, originalEvent, index }` – verify
  the exact shape on primeng.dev or in the typings under the main session's scratchpad if available, otherwise in the
  PrimeNG docs).
- Row editing (`pEditableRow`, `pInitEditableRow`, `pSaveEditableRow`, `pCancelEditableRow`, `editingRowKeys`):
  **not built** (owner).
- `[reorderableColumns]="true"` on the table, `th pReorderableColumn` (`pReorderableColumnDisabled`), output
  `(onColReorder)` (`{ dragIndex, dropIndex, columns }`). PrimeNG requires the columns to come from `[columns]` with
  `let-columns` in the header / body templates.

## Decisions (owner, 2026-11-27 – do not change without asking)

- **Cell editing only.** Click / Enter / F2 on an editable cell opens its editor, Enter commits, Tab commits and moves
  to the next editable cell (Shift+Tab: previous), Escape cancels, a click outside commits. Events start, complete,
  cancel. No row editing.
- **Values like PrimeNG:** the editor template binds to the row directly (e.g. `[(ngModel)]="row.name"`); the table
  only manages which cell is in edit mode and emits the events. On cancel the table restores the value it read when
  editing started (`field` path, also dotted paths – reuse `table-field.ts`). Migrated templates keep working.
- **Reorder: drag & drop + keyboard.** Drag the header cell (`@angular/cdk/drag-drop`), plus Alt+ArrowLeft /
  Alt+ArrowRight on a focused header for keyboard and screen reader users, with a live announcement ("Name moved to
  position 2 of 5"). The order is part of the table state (so `stateStorage` keeps it). Works when the columns come
  from `columns` (config mode, or template mode looping over the table's ordered columns), like PrimeNG.

## Step 1 – Cell editing (template mode) (done 2026-11-27, reviewed, browser-checked)

- Directives / components (names follow the table's existing ones – check `fxSortable`, `fxSelectableRow` …):
  `td[fxEditableCell]="row"` + `fxEditableCellField` (+ `fxEditableCellDisabled`), `fx-cell-editor` with
  `<ng-template fxCellInput>` / `<ng-template fxCellOutput>`. Table outputs `editInit`, `editComplete`, `editCancel`
  with `{ row, field, index, originalEvent }`. The editor input gets focus when the cell opens; focus returns to the
  cell on commit / cancel (except Tab, which moves on).
- a11y: the cell is focusable (roving or tabindex 0 – check what the table does for other interactive cells), has
  an accessible hint that it is editable (e.g. `aria-description` via the table's labels / `provideFxUi` i18n – check
  the existing labels mechanism), no nested interactive element in output mode.
- Tests: click opens + input focused; Enter commits (`editComplete` once, value kept); Escape cancels (value
  restored, `editCancel`); Tab moves to the next editable cell; disabled cell does not open; click outside commits.
- Showcase: "Cell editing" demo (`*.example.ts`), API rows, MIGRATION row for `pEditableColumn` / `p-cellEditor`.

## Step 2 – Cell editing in config mode (done 2026-11-27, reviewed)

- Columns gain `editable?: boolean`; the editor comes from a template per field (e.g. `<ng-template fxColumnEditor
="name" let-row>`, check how config mode already takes per-column cell templates and follow that). Same keyboard,
  events and restore as step 1 (share the logic, no copy).
- Tests: one config-mode test (open, commit, cancel). Showcase: extend the demo or a second example.

## Step 3 – Column reorder (done 2026-11-27, reviewed, browser-checked; Alt+ArrowLeft vs. Chrome Back open) (done 2026-11-27, browser-checked, not yet reviewed)

- Table input `reorderableColumns`, `th[fxReorderableColumn]` (+ `fxReorderableColumnDisabled`) for template mode,
  automatic for config-mode headers; state `columnOrder` (field list) in `FxTableState` incl. `stateStorage` restore
  and a fallback when columns change (unknown fields dropped, new ones appended); output `columnReorder`
  `{ previousIndex, currentIndex, columns }`. Template mode gets the ordered columns through the header / body
  template context (`let-columns`, like PrimeNG – check what the context has today).
- Drag preview / placeholder styling consistent with the theme; RTL (drag direction and Alt+Arrow meaning follow
  `dir`); frozen / selection / expansion columns are not reorderable.
- Tests: Alt+ArrowRight moves a column (order + announcement + output); state restore from storage; disabled column
  does not move. Drag & drop itself is checked in the browser (CDK covers the mechanics).
- Showcase: "Column reorder" demo; MIGRATION rows for `reorderableColumns` / `pReorderableColumn` / `onColReorder`.

## Step 4 – Migration mapping (done 2026-11-27)

- `projects/ui/schematics/primeng-migration/mapping`: `pEditableColumn` → `fxEditableCell` (+ `pEditableColumnField`
  → `fxEditableCellField`, `pEditableColumnDisabled`, `pEditableColumnRowIndex` → TODO if not needed), `p-cellEditor`
  → `fx-cell-editor`, `#input` / `#output` / `pTemplate="input|output"` → `fxCellInput` / `fxCellOutput`,
  `(onEditInit|Complete|Cancel)` → `(editInit|Complete|Cancel)` with a `$event` TODO for the changed shape,
  `editMode="row"` / row-editing directives → TODO; `pReorderableColumn` → `fxReorderableColumn`,
  `(onColReorder)` → `(columnReorder)` + `$event` TODO. Sample app + golden files, mapping check, CLI run.
- Remove the "not needed for now" TODOs for these from the mapping.
- The cell-editing part was pulled forward into the step 1 fix (b31179f); step 4 covers reorder plus the existing
  gap `let-rowIndex="rowIndex"` in p-table body templates (our context names it `index` – check and map).

## Done means

Per step: lint, test, build pass; showcase page updated; MIGRATION + ARCHITECTURE updated; browser check on a dev
server port with Chrome (connected; :4300 runs from main and watches files – never touch :4200).

## Open questions

- Step 1 does not build: `pFocusCellSelector` (the first input, textarea, select, button, combobox or focusable
  element of the editor gets the focus; a selector input could follow if the app needs it), arrow-key navigation
  between cells (PrimeNG moves with ArrowUp / Down / Left / Right inside editors), and the `isEditingCellValid`
  check (PrimeNG refuses to close a cell whose `ngModel` is invalid). Decide with the owner whether any is needed.
- Shift+Tab on the first editable cell lands on the cell itself (it precedes its input in the tab order); a second
  press leaves the table.
- Step 3: during a drag only the header cell moves (CDK sorts the `th`s); the body columns follow on drop. Moving the
  body cells live would need a custom sort strategy. Decide whether that is enough.
- Step 3: the drop list has no `withScrollableParents`, so a header drag does not auto-scroll a horizontally
  scrolling table. Not verified with a wide table.
- Step 4: the field of `pReorderableColumn` is derived only from a loop (`@for` / `*ngFor`) over the `columns` variable
  of the header template; a loop over the component's own column array gets the rename plus a TODO (it cannot be known
  that its items have a `field`). Even a derived `col.field` assumes the columns are `{ field, … }` objects.
- Step 4 (owner decision): the row template context has `rowIndex` (`first + index`, like PrimeNG); the schematic
  leaves `let-x="rowIndex"` unchanged.
