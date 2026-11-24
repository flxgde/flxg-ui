import { ApiRow } from '../../shared';

/** Selection and row expansion rows of the table API. */
export const TABLE_SELECTION_API: ApiRow[] = [
  {
    name: 'selectionMode',
    type: "'single' | 'multiple'",
    description:
      'Turns on selection: row click and Enter / Space on the focused row toggle it (`aria-selected`, rows get `tabindex="0"`). Clicks on buttons, links, inputs and other controls inside a row are ignored. `single` also deselects on a second click (no `metaKeySelection`).',
  },
  {
    name: 'selection',
    type: 'T | T[] | null',
    description:
      'Two-way: the selected row (`single`) or an array (`multiple`). Compared with `dataKey`, so re-fetched objects stay selected. Persists across pages, sorting and filters.',
  },
  {
    name: 'dataKey',
    type: 'string',
    description:
      'Identifying (dotted) property of a row; used by `selection` and `expandedRowKeys`.',
  },
  {
    name: 'selectOnRowClick',
    type: 'boolean',
    default: 'true',
    description: 'Turn off for checkbox-only selection (rows are then not focusable or clickable).',
  },
  {
    name: "column.type: 'selection'",
    type: 'FxTableColumn',
    description:
      'A checkbox column (`field` is just its unique key, default width 3rem). In `multiple` mode the header checkbox selects every row of the filtered result on all pages; it is indeterminate when only some are selected.',
  },
];
