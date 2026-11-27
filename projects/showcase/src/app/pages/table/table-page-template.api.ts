import { ApiRow } from '../../shared';

/** Template mode rows of the table API. */
export const TABLE_TEMPLATE_API: ApiRow[] = [
  {
    kind: 'template',
    name: 'ng-template[fxTableRow]',
    type: 'FxTableRowTemplate',
    description:
      'Template mode (PrimeNG `pTemplate="body"`): your own `<tr>` per row of the current page (after filter, sort and page). Context: `$implicit` = row, `index` (within the page), `selected`, `expanded`, `columns`. `[columns]` is optional then.',
  },
  {
    kind: 'template',
    name: 'ng-template[fxTableHeader]',
    type: 'FxTableHeaderTemplate',
    description:
      'Template mode (PrimeNG `pTemplate="header"`): your own header `<tr>`s inside `thead`. Context: `$implicit` = `columns`.',
  },
  {
    kind: 'template',
    name: 'ng-template[fxTableCaption]',
    type: 'FxTableCaption',
    description:
      'Content above the table (PrimeNG `pTemplate="caption"`), both modes, e.g. a search input calling `filterGlobal`.',
  },
  {
    kind: 'template',
    name: 'ng-template[fxTableEmpty]',
    type: 'FxTableEmpty',
    description:
      'Custom markup of the empty state (PrimeNG `pTemplate="emptymessage"`), both modes; replaces `emptyMessage`.',
  },
  {
    kind: 'template',
    name: 'ng-template[fxTableColgroup]',
    type: 'FxTableColgroup',
    description:
      'Template mode: render your own `<colgroup>` for the column widths (PrimeNG `pTemplate="colgroup"`).',
  },
  {
    kind: 'input',
    name: 'th[fxSortable]',
    type: 'string',
    description:
      'Sorts by the given field on click or Enter / Space (PrimeNG `pSortableColumn`): whole cell is the target, sets `aria-sort`, ctrl / meta click adds a column in `sortMode="multiple"`. Clicks on controls inside the cell are ignored.',
  },
  {
    kind: 'template',
    name: 'fx-table-sort-icon',
    type: 'component',
    description:
      'Sort direction arrows (PrimeNG `p-sortIcon`); follows the surrounding `th[fxSortable]`, or the `field` input.',
  },
  {
    kind: 'template',
    name: 'fx-table-filter',
    type: 'component',
    description:
      'Column filter button for custom headers (PrimeNG `p-columnFilter`). Inputs: `field`, `type` (`text` / `boolean` / `options` / `date` / `custom`), `header`, `matchMode` (`type="date"` takes `dateIs`, `dateBefore`, `dateAfter`, `between`), `filterFn`, `dataKey`, and for `options` `options`, `optionLabel`, `optionValue`; a `custom` type uses `ng-template[fxFilter="field"]`.',
  },
  {
    kind: 'input',
    name: 'tr[fxSelectableRow]',
    type: 'T',
    description:
      'Makes a custom row selectable (PrimeNG `pSelectableRow`) with the rules of `selectionMode`: `aria-selected`, click and Enter / Space toggle, controls inside are ignored; `tabindex="0"` only without an `fx-table-checkbox` in the row.',
  },
  {
    kind: 'template',
    name: 'fx-table-checkbox / fx-table-header-checkbox',
    type: 'components',
    description:
      'Row checkbox (`[row]`, PrimeNG `p-tableCheckbox`) and select-all checkbox (PrimeNG `p-tableHeaderCheckbox`, only in `multiple` mode, covers the filtered result).',
  },
  {
    kind: 'input',
    name: '[fxRowToggler]',
    type: 'T',
    description:
      'Turns a button into the expand / collapse toggle of a row (PrimeNG `pRowToggler`): `aria-expanded`, `aria-controls`; needs `dataKey`, hidden for rows without a key. Give it an `aria-label`.',
  },
];
