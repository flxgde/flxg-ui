import { ApiRow } from '../../shared';

/** Selection and row expansion rows of the table API. */
export const TABLE_SELECTION_API: ApiRow[] = [
  {
    kind: 'input',
    name: 'selectionMode',
    type: "'single' | 'multiple'",
    description:
      'Turns on selection: row click and Enter / Space on the focused row toggle it (`aria-selected`; rows get `tabindex="0"` only without a selection column, whose checkbox is the tab stop then). Clicks on buttons, links, inputs, selects, toggles and other controls inside a row, and clicks that end a text selection, are ignored. `single` also deselects on a second click (no `metaKeySelection`).',
  },
  {
    kind: 'input',
    name: 'selection',
    type: 'T | T[] | null',
    description:
      'Two-way: the selected row (`single`) or an array (`multiple`). Compared with `dataKey`, so re-fetched objects stay selected. Persists across pages, sorting and filters.',
  },
  {
    kind: 'input',
    name: 'dataKey',
    type: 'string',
    description:
      'Identifying (dotted) property of a row; used by `selection` and `expandedRowKeys`.',
  },
  {
    kind: 'input',
    name: 'selectOnRowClick',
    type: 'boolean',
    default: 'true',
    description: 'Turn off for checkbox-only selection (rows are then not focusable or clickable).',
  },
  {
    kind: 'input',
    name: "column.type: 'selection'",
    type: 'FxTableColumn',
    description:
      'A checkbox column (`field` is just its unique key, default width 3rem). The header cell is named by `header` or `labels.selectColumn` (screen reader only). In `multiple` mode the header checkbox selects every row of the filtered result on all pages; it is indeterminate when only some are selected.',
  },
  {
    kind: 'input',
    name: 'expandedRowKeys',
    type: 'Record<string, boolean>',
    default: '{}',
    description:
      'Two-way: expanded rows as `{ [dataKey value]: true }` (PrimeNG `expandedRowKeys`). Needs `dataKey`; rows without a key value cannot expand. Follows sorting, filtering and paging.',
  },
  {
    kind: 'input',
    name: "column.type: 'expansion'",
    type: 'FxTableColumn',
    description:
      'A column with the expand / collapse button (`aria-expanded`, `aria-controls` while expanded; `field` is just its unique key, default width 3rem). The header cell is named by `header` or `labels.expansionColumn` (screen reader only).',
  },
  {
    kind: 'template',
    name: 'ng-template[fxRowExpansion]',
    type: 'FxRowExpansion',
    description:
      'Content of an expanded row, rendered in an extra full-width row below it. Context: `$implicit` = row.',
  },
];
