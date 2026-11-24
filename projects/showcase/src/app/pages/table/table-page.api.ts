import { ApiRow } from '../../shared';

export const TABLE_API: ApiRow[] = [
  { name: 'value', type: 'readonly T[]', default: '[]', description: 'The rows.' },
  {
    name: 'columns',
    type: 'FxTableColumn<T>[]',
    default: '[]',
    description:
      'Column definitions: `field` (dotted path, unique key), `header`, `width`, `align`, `sortable`.',
  },
  {
    name: 'loading',
    type: 'boolean',
    default: 'false',
    description:
      'Skeleton rows while there are no rows yet, otherwise dimmed rows. Sets `aria-busy`.',
  },
  { name: 'loadingRows', type: 'number', default: '5', description: 'Number of skeleton rows.' },
  {
    name: 'emptyMessage',
    type: 'string',
    default: 'labels.noRecords',
    description: 'Text of the empty state.',
  },
  { name: 'label', type: 'string', description: 'Accessible name (`aria-label`) of the table.' },
  {
    name: 'state',
    type: 'FxTableState',
    description:
      'Two-way state. Sort: `sortField` + `sortOrder` (1 / -1) in `single` mode, `multiSort` (`{ field, order }[]`) in `multiple` mode.',
  },
  {
    name: 'sortMode',
    type: "'single' | 'multiple'",
    default: "'single'",
    description:
      'Multiple: ctrl / meta click adds columns, a plain click sorts by that column only.',
  },
  {
    name: 'emptyLast',
    type: 'boolean',
    default: 'false',
    description:
      'Sorts empty values (null, undefined, NaN) last in both directions. Default like PrimeNG: first when ascending.',
  },
  {
    name: 'removableSort',
    type: 'boolean',
    default: 'false',
    description: 'A third click on a sorted column removes the sort.',
  },
  {
    name: 'customSort',
    type: 'FxTableCustomSort<T>',
    description:
      'Replaces the built-in comparison: `(rows, sort) => rows`. Called only while a sort is active; must not mutate `rows`.',
  },
  {
    name: 'rows',
    type: 'number',
    description:
      'Page size (two-way). Setting it shows the paginator; `state.rows` wins when both are set.',
  },
  {
    name: 'rowsPerPageOptions',
    type: 'number[]',
    description: 'Choices of the rows-per-page select; without it the select is hidden.',
  },
  {
    name: 'reportTemplate',
    type: 'string',
    description:
      'Text next to the page buttons with the placeholders `{first}`, `{last}`, `{totalRecords}`, `{currentPage}`, `{totalPages}`, `{rows}`; hidden when not set.',
  },
  {
    name: 'state.first / state.rows',
    type: 'FxTableState',
    description:
      'Index of the first row of the page (after filter and sort) and the page size. Sorting starts over on the first page; a too-large `first` is clamped to the last page.',
  },
  {
    name: 'ng-template[fxCell]',
    type: 'FxTableCell',
    description:
      'Custom cell of the column named by `fxCell="field"`. Context: `$implicit` = row, `value`, `column`.',
  },
  {
    name: '--fx-table-*',
    type: 'CSS',
    description: '`font-size`, `cell-padding-x`, `cell-padding-y`, `header-bg`.',
  },
];
