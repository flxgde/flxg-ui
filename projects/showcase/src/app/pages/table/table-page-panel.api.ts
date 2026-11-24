import { ApiRow } from '../../shared';

/** Filter panel rows of the table API. */
export const TABLE_PANEL_API: ApiRow[] = [
  {
    name: 'filterDisplay',
    type: "'menu' | 'panel'",
    default: "'menu'",
    description:
      '`menu`: a funnel with a popover per filterable column header (PrimeNG `display="menu"`). `panel`: no funnels (also hides `fx-table-filter` blocks in template mode, they still register their column), a "Filters" button with a badge of the active filters at the start of the caption, and one panel with all filters over the left edge of the table (paginator stays free).',
  },
  {
    name: 'filterPanelOpen',
    type: 'boolean',
    default: 'false',
    description:
      'Two-way: whether the filter panel is open. Not modal, no focus trap; Escape and the "Show N results" button close it and return focus to the toggle.',
  },
  {
    name: 'openFilters() / closeFilters()',
    type: 'methods',
    description: 'Open and close the filter panel from code.',
  },
  {
    name: 'fx-table-filter-toggle',
    type: 'component',
    description:
      'The "Filters" button with the badge (`aria-expanded`, `aria-controls`) for your own placement, e.g. in an `fxTableCaption`. Inside an `fx-table` only.',
  },
];
