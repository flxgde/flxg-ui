import { ApiRow } from '../../shared';
import { TABLE_SCROLL_API } from './table-page-scroll.api';
import { TABLE_FILTER_API } from './table-page-filter.api';
import { TABLE_LAZY_API } from './table-page-lazy.api';
import { TABLE_PANEL_API } from './table-page-panel.api';
import { TABLE_SELECTION_API } from './table-page-selection.api';
import { TABLE_REORDER_API } from './table-page-reorder.api';
import { TABLE_TEMPLATE_API } from './table-page-template.api';

export const TABLE_API: ApiRow[] = [
  { kind: 'input', name: 'value', type: 'readonly T[]', default: '[]', description: 'The rows.' },
  {
    kind: 'input',
    name: 'columns',
    type: 'FxTableColumn<T>[]',
    default: '[]',
    description:
      'Column definitions: `field` (dotted path, unique key), `header`, `width`, `align`, `sortable`, `editable` (cell editing with `fxColumnEditor`).',
  },
  {
    kind: 'input',
    name: 'emptyMessage',
    type: 'string',
    default: 'labels.noRecords',
    description: 'Text of the empty state.',
  },
  {
    kind: 'input',
    name: 'label',
    type: 'string',
    description: 'Accessible name (`aria-label`) of the table.',
  },
  {
    kind: 'input',
    name: 'state',
    type: 'FxTableState',
    description:
      'Two-way state. Sort: `sortField` + `sortOrder` (1 / -1) in `single` mode, `multiSort` (`{ field, order }[]`) in `multiple` mode.',
  },
  {
    kind: 'input',
    name: 'sortMode',
    type: "'single' | 'multiple'",
    default: "'single'",
    description:
      'Multiple: ctrl / meta click adds columns, a plain click sorts by that column only.',
  },
  {
    kind: 'input',
    name: 'emptyLast',
    type: 'boolean',
    default: 'false',
    description:
      'Sorts empty values (null, undefined, NaN) last in both directions. Default like PrimeNG: first when ascending.',
  },
  {
    kind: 'input',
    name: 'additiveSort',
    type: 'boolean',
    default: 'false',
    description:
      'With `sortMode="multiple"`, every click or Enter / Space on a sortable header adds or cycles the column like ctrl / meta (for touch); no effect in `single` mode.',
  },
  {
    kind: 'input',
    name: 'removableSort',
    type: 'boolean',
    default: 'false',
    description: 'A third click on a sorted column removes the sort.',
  },
  {
    kind: 'input',
    name: 'customSort',
    type: 'FxTableCustomSort<T>',
    description:
      'Replaces the built-in comparison: `(rows, sort) => rows`. Called only while a sort is active; must not mutate `rows`.',
  },
  {
    kind: 'input',
    name: 'rows',
    type: 'number',
    description:
      'Page size (two-way). Setting it shows the paginator; `state.rows` wins when both are set.',
  },
  {
    kind: 'input',
    name: 'rowsPerPageOptions',
    type: 'number[]',
    description: 'Choices of the rows-per-page select; without it the select is hidden.',
  },
  {
    kind: 'input',
    name: 'reportTemplate',
    type: 'string',
    description:
      'Overrides `labels.paginatorReport` (default `Showing {first} to {last} of {totalRecords}`). Placeholders: `{first}`, `{last}`, `{totalRecords}`, `{currentPage}`, `{totalPages}`, `{rows}`.',
  },
  {
    kind: 'input',
    name: 'showPageReport',
    type: 'boolean',
    default: 'true',
    description: 'Shows the report next to the page buttons while paging is on.',
  },
  {
    kind: 'input',
    name: 'state.first / state.rows',
    type: 'FxTableState',
    description:
      'Index of the first row of the page (after filter and sort) and the page size. Sorting starts over on the first page; a too-large `first` is clamped to the last page.',
  },
  {
    kind: 'input',
    name: 'column.filter',
    type: "'text' | 'boolean' | 'options' | 'date' | 'custom'",
    description:
      "Adds a filter popover to the header. `options` renders a checkbox list of `filterOptions` (value: array of checked option values). `date` renders a datepicker (a range picker with `matchMode: 'between'`; value `Date` / `FxDateRange`, ISO strings after a `stateStorage` restore are accepted). `custom` needs an `ng-template[fxFilter=\"field\"]`. The value is stored in `state.filters[field]`; empty values (`null`, `''`, `[]`) remove the filter, `false` is a filter.",
  },
  {
    kind: 'input',
    name: 'column.matchMode',
    type: "'contains' | 'equals' | 'in' | 'dateIs' | 'dateBefore' | 'dateAfter' | 'between'",
    description:
      'Default `contains` for `text`, `in` for `options`, `dateIs` for `date`, otherwise `equals` (deep equality). `in`: the cell value equals one entry of an array filter value. Date modes compare by day (time ignored): `dateIs` same day, `dateBefore` / `dateAfter` strictly before / after, `between` inclusive range where `end: null` means from `start` on; a cell that is no valid date never matches.',
  },
  {
    kind: 'input',
    name: 'column.filterFn',
    type: '(value, filter) => boolean',
    description: 'Replaces the match mode.',
  },
  {
    kind: 'input',
    name: 'column.dataKey',
    type: 'string',
    description: 'Identifying property of object cell values for `equals` and `in`.',
  },
  ...TABLE_FILTER_API,
  ...TABLE_PANEL_API,
  ...TABLE_LAZY_API,
  ...TABLE_SCROLL_API,
  ...TABLE_SELECTION_API,
  ...TABLE_TEMPLATE_API,
  ...TABLE_REORDER_API,
];
