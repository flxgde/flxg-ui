import { ApiRow } from '../../shared';

/** Filter panel rows of the table API. */
/** Filter panel and options filter rows of the table API. */
export const TABLE_PANEL_API: ApiRow[] = [
  {
    kind: 'input',
    name: 'column.filterOptions',
    type: 'unknown[]',
    description:
      'Choices of an `options` filter: values or objects, like `options` of the select. From 8 options on the list gets a search field (case-insensitive contains in the config locale). The list is a `role="group"` named after the column header and scrolls inside the popover and the panel when it is long.',
  },
  {
    kind: 'input',
    name: 'column.optionLabel / column.optionValue',
    type: 'string | (option) => …',
    description:
      'Label and value of an `options` filter entry (key, dot path or function; PrimeNG compatible, same rules as the select). Without `optionValue` the object itself (or its `value` property) is the filter value; `dataKey` compares object values by that property.',
  },
  {
    kind: 'input',
    name: 'filterDisplay',
    type: "'menu' | 'panel'",
    default: "'menu'",
    description:
      '`menu`: a funnel with a popover per filterable column header (PrimeNG `display="menu"`). `panel`: no funnels (also hides `fx-table-filter` blocks in template mode, they still register their column), a "Filters" button with a badge of the active filters at the start of the caption, and one panel with all filters over the left edge of the table (paginator stays free).',
  },
  {
    kind: 'input',
    name: 'filterPanelOpen',
    type: 'boolean',
    default: 'false',
    description:
      'Two-way: whether the filter panel is open. Not modal, no focus trap; Escape and the "Show N results" button close it and return focus to the toggle.',
  },
  {
    kind: 'method',
    name: 'openFilters() / closeFilters()',
    type: 'methods',
    description: 'Open and close the filter panel from code.',
  },
  {
    kind: 'template',
    name: 'fx-table-filter-toggle',
    type: 'component',
    description:
      'The "Filters" button with the badge (`aria-expanded`, `aria-controls`) for your own placement, e.g. in an `fxTableCaption`. Inside an `fx-table` only.',
  },
];
