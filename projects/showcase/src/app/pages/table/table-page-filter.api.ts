import { ApiRow } from '../../shared';

/** Global filter, filter templates and CSS variable rows of the table API. */
export const TABLE_FILTER_API: ApiRow[] = [
  {
    kind: 'input',
    name: 'globalFilterFields',
    type: 'string[]',
    description:
      'Fields searched by `state.globalFilter` (contains); default: the `columns`, or all primitive properties of a row in template mode without `columns`. Object values are skipped.',
  },
  {
    kind: 'method',
    name: 'filterGlobal(text)',
    type: 'method',
    description:
      'Sets `state.globalFilter`, e.g. from your own search input (PrimeNG `filterGlobal`).',
  },
  {
    kind: 'template',
    name: 'ng-template[fxFilter]',
    type: 'FxTableFilterTemplate',
    description:
      'Filter control of a `custom` column. Context: `$implicit` = current filter value, `filter(value)`, `close()`, `column`.',
  },
  {
    kind: 'template',
    name: 'ng-template[fxCell]',
    type: 'FxTableCell',
    description:
      'Custom cell of the column named by `fxCell="field"`. Context: `$implicit` = row, `value`, `column`.',
  },
  {
    kind: 'css',
    name: '--fx-table-*',
    type: 'CSS',
    description: '`font-size`, `cell-padding-x`, `cell-padding-y`, `header-bg`.',
  },
  {
    kind: 'css',
    name: '--fx-options-max-h',
    type: 'CSS',
    description:
      'Max height of the options filter list (default `15rem`). Inside the filter panel the list has no own limit and only the panel scrolls; `--fx-filter-panel-width` and `--fx-filter-panel-min-height` size the panel.',
  },
];
