import {
  TABLE_CELL,
  TABLE_CELL_PADDING,
  TABLE_EMPTY,
  TABLE_HEADER_CELL,
  TABLE_ROOT,
  TABLE_ROW_SELECTABLE,
  TABLE_ROW_SELECTED,
  TABLE_SCROLL,
  TABLE_TEMPLATE_ROOT,
} from '@flxg/ui/table';

/** The tree table shares root, cell, header and empty-state looks with the table. */
export const TREE_TABLE_HEADER = `${TABLE_CELL_PADDING} ${TABLE_HEADER_CELL} text-start`;

export const TREE_TABLE_ROW =
  'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--fx-ring-color)';
export const TREE_TABLE_ROW_CLICKABLE = TABLE_ROW_SELECTABLE;
export const TREE_TABLE_ROW_SELECTED = TABLE_ROW_SELECTED;

export const TREE_TABLE_TOGGLE =
  'inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-(--fx-radius-sm) border-0 bg-transparent p-0 text-inherit transition-colors hover:bg-fx-bg-muted';
export const TREE_TABLE_CHEVRON = 'size-4 transition-transform duration-fx-fast ease-fx';

/** Class groups used by `tree-table.html`. */
export const TREE_TABLE_STYLES = {
  root: TABLE_ROOT,
  scroll: TABLE_SCROLL,
  header: TREE_TABLE_HEADER,
  cell: TABLE_CELL,
  empty: TABLE_EMPTY,
  template: TABLE_TEMPLATE_ROOT,
};
