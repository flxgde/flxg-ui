const PADDING =
  'px-[var(--fx-table-cell-padding-x,0.75rem)] py-[var(--fx-table-cell-padding-y,0.625rem)]';

export const TREE_TABLE_ROOT =
  'w-full border-collapse text-left text-[length:var(--fx-table-font-size,0.875rem)] text-fx-fg';
export const TREE_TABLE_SCROLL = 'overflow-x-auto';
export const TREE_TABLE_HEADER = `${PADDING} border-b border-fx-border bg-[var(--fx-table-header-bg,var(--fx-sunken-bg,var(--fx-bg-muted)))] fx-heading whitespace-nowrap text-start`;
export const TREE_TABLE_CELL = `${PADDING} border-b border-fx-border`;
export const TREE_TABLE_EMPTY = 'px-3 py-8 text-center text-fx-fg-muted';

/** Template mode: styles the consumer's own `th` / `td` like config mode (`:where` keeps specificity at zero). */
export const TREE_TABLE_TEMPLATE =
  '[:where(&_th)]:border-b [:where(&_th)]:border-fx-border [:where(&_th)]:bg-[var(--fx-table-header-bg,var(--fx-sunken-bg,var(--fx-bg-muted)))] ' +
  '[:where(&_th)]:fx-heading [:where(&_th)]:whitespace-nowrap [:where(&_th)]:text-start ' +
  '[:where(&_th)]:px-[var(--fx-table-cell-padding-x,0.75rem)] [:where(&_th)]:py-[var(--fx-table-cell-padding-y,0.625rem)] ' +
  '[:where(&_td)]:border-b [:where(&_td)]:border-fx-border [:where(&_td)]:px-[var(--fx-table-cell-padding-x,0.75rem)] ' +
  '[:where(&_td)]:py-[var(--fx-table-cell-padding-y,0.625rem)]';

const ROW_FOCUS =
  'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--fx-ring-color)';
export const TREE_TABLE_ROW = ROW_FOCUS;
export const TREE_TABLE_ROW_CLICKABLE = `cursor-pointer hover:bg-fx-bg-muted ${ROW_FOCUS}`;
export const TREE_TABLE_ROW_SELECTED = `bg-fx-primary-subtle ${ROW_FOCUS}`;

export const TREE_TABLE_TOGGLE =
  'inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-(--fx-radius-sm) border-0 bg-transparent p-0 text-inherit transition-colors hover:bg-fx-bg-muted';
export const TREE_TABLE_CHEVRON = 'size-4 transition-transform duration-fx-fast ease-fx';

/** Class groups used by `tree-table.html`. */
export const TREE_TABLE_STYLES = {
  root: TREE_TABLE_ROOT,
  scroll: TREE_TABLE_SCROLL,
  header: TREE_TABLE_HEADER,
  cell: TREE_TABLE_CELL,
  empty: TREE_TABLE_EMPTY,
  template: TREE_TABLE_TEMPLATE,
};
