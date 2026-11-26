import { ApiRow } from '../../shared';
import { TABLE_SCROLL_API } from './table-page-scroll.api';
import { TABLE_LAZY_API } from './table-page-lazy.api';
import { TABLE_PANEL_API } from './table-page-panel.api';
import { TABLE_SELECTION_API } from './table-page-selection.api';
import { TABLE_TEMPLATE_API } from './table-page-template.api';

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
      'Overrides `labels.paginatorReport` (default `Showing {first} to {last} of {totalRecords}`). Placeholders: `{first}`, `{last}`, `{totalRecords}`, `{currentPage}`, `{totalPages}`, `{rows}`.',
  },
  {
    name: 'showPageReport',
    type: 'boolean',
    default: 'true',
    description: 'Shows the report next to the page buttons while paging is on.',
  },
  {
    name: 'state.first / state.rows',
    type: 'FxTableState',
    description:
      'Index of the first row of the page (after filter and sort) and the page size. Sorting starts over on the first page; a too-large `first` is clamped to the last page.',
  },
  {
    name: 'column.filter',
    type: "'text' | 'boolean' | 'options' | 'date' | 'custom'",
    description:
      'Adds a filter popover to the header. `options` renders a checkbox list of `filterOptions` (value: array of checked option values). `date` renders a datepicker (a range picker with `matchMode: \'between\'`; value `Date` / `FxDateRange`, ISO strings after a `stateStorage` restore are accepted). `custom` needs an `ng-template[fxFilter="field"]`. The value is stored in `state.filters[field]`; empty values (`null`, `\'\'`, `[]`) remove the filter, `false` is a filter.',
  },
  {
    name: 'column.matchMode',
    type: "'contains' | 'equals' | 'in' | 'dateIs' | 'dateBefore' | 'dateAfter' | 'between'",
    description:
      'Default `contains` for `text`, `in` for `options`, `dateIs` for `date`, otherwise `equals` (deep equality). `in`: the cell value equals one entry of an array filter value. Date modes compare by day (time ignored): `dateIs` same day, `dateBefore` / `dateAfter` strictly before / after, `between` inclusive range where `end: null` means from `start` on; a cell that is no valid date never matches.',
  },
  {
    name: 'column.filterFn',
    type: '(value, filter) => boolean',
    description: 'Replaces the match mode.',
  },
  {
    name: 'column.dataKey',
    type: 'string',
    description: 'Identifying property of object cell values for `equals` and `in`.',
  },
  {
    name: 'globalFilterFields',
    type: 'string[]',
    description:
      'Fields searched by `state.globalFilter` (contains); default: the `columns`, or all primitive properties of a row in template mode without `columns`. Object values are skipped.',
  },
  {
    name: 'filterGlobal(text)',
    type: 'method',
    description:
      'Sets `state.globalFilter`, e.g. from your own search input (PrimeNG `filterGlobal`).',
  },
  {
    name: 'ng-template[fxFilter]',
    type: 'FxTableFilterTemplate',
    description:
      'Filter control of a `custom` column. Context: `$implicit` = current filter value, `filter(value)`, `close()`, `column`.',
  },
  ...TABLE_PANEL_API,
  ...TABLE_LAZY_API,
  ...TABLE_SCROLL_API,
  ...TABLE_SELECTION_API,
  ...TABLE_TEMPLATE_API,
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
  {
    name: '--fx-options-max-h',
    type: 'CSS',
    description:
      'Max height of the options filter list (default `15rem`). Inside the filter panel the list has no own limit and only the panel scrolls; `--fx-filter-panel-width` and `--fx-filter-panel-min-height` size the panel.',
  },
];
