export const TABLE_HOST = 'block w-full';
/** Building block for flxg table components. */
export const TABLE_SCROLL = 'isolate overflow-x-auto';
/** Building block for flxg table components. */
export const TABLE_ROOT =
  'w-full border-collapse text-left text-[length:var(--fx-table-font-size,0.875rem)] text-fx-fg';
/** Building block for flxg table components. */
export const TABLE_CELL_PADDING =
  'px-[var(--fx-table-cell-padding-x,0.75rem)] py-[var(--fx-table-cell-padding-y,0.625rem)]';
/** Building block for flxg table components. */
export const TABLE_HEADER_CELL =
  'border-b border-fx-border bg-[var(--fx-table-header-bg,var(--fx-sunken-bg,var(--fx-bg-muted)))] fx-heading whitespace-nowrap';
/** Building block for flxg table components. */
export const TABLE_CELL = `${TABLE_CELL_PADDING} border-b border-fx-border`;
/** Building block for flxg table components. */
export const TABLE_EMPTY = 'px-3 py-8 text-center text-fx-fg-muted';

const TABLE_ALIGN = {
  start: 'text-start',
  center: 'text-center',
  end: 'text-end',
} as const;

/** Fills the whole header cell (the cell has no padding then), so the entire cell is the click target. */
const TABLE_SORT_BUTTON =
  `${TABLE_CELL_PADDING} flex min-w-0 flex-1 cursor-pointer items-center gap-1 border-0 bg-transparent font-[inherit] text-inherit [text-transform:inherit] [letter-spacing:inherit] ` +
  'transition-colors hover:bg-[color-mix(in_oklab,currentColor_7%,transparent)] focus-visible:outline-2 focus-visible:-outline-offset-2 ' +
  'focus-visible:outline-(--fx-ring-color)';

const TABLE_SORT_JUSTIFY = {
  start: 'justify-start',
  center: 'justify-center',
  end: 'justify-end',
} as const;
const TABLE_SORT_INDEX = 'ms-1 text-[0.7em] font-normal tabular-nums text-fx-fg-muted';
const TABLE_HEADER_INNER = 'flex items-center gap-1';

/** Building block for flxg table components. */
export const TABLE_ROW_SELECTABLE =
  'cursor-pointer hover:bg-fx-bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--fx-ring-color)';
/** Building block for flxg table components. */
export const TABLE_ROW_SELECTED =
  'bg-fx-primary-subtle focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--fx-ring-color)';
const TABLE_DETAIL = 'border-b border-fx-border bg-fx-bg-muted/40 p-0';
/** Expansion detail: grid rows 0fr → 1fr (leave via `animate.leave` on the row in the template). */
export const TABLE_DETAIL_BODY =
  'grid grid-rows-[1fr] transition-[grid-template-rows] duration-fx-slow ease-fx-out';
/** Added after the first render only, so initially expanded rows do not animate on first paint. */
export const TABLE_DETAIL_ENTER = 'starting:grid-rows-[0fr]';
/** Detail row: the leave is `data-leaving:` (set by `fxDetailLeave`): fade out and collapse the grid rows. */
const TABLE_DETAIL_ROW =
  'transition-opacity duration-fx-slow ease-fx-in data-leaving:opacity-0 ' +
  'data-leaving:[&>td>div]:grid-rows-[0fr]! data-leaving:[&>td>div]:ease-fx-in!';
const TABLE_DETAIL_INNER = `min-h-0 overflow-hidden`;
const TABLE_DETAIL_CONTENT = TABLE_CELL_PADDING;

/**
 * Building block for flxg table components. Template mode: styles the consumer's own `th` / `td` like config mode
 * (`:where` keeps specificity at zero).
 */
export const TABLE_TEMPLATE_ROOT =
  '[:where(&_th)]:border-b [:where(&_th)]:border-fx-border [:where(&_th)]:bg-[var(--fx-table-header-bg,var(--fx-sunken-bg,var(--fx-bg-muted)))] ' +
  '[:where(&_th)]:fx-heading [:where(&_th)]:whitespace-nowrap [:where(&_th)]:text-start ' +
  '[:where(&_th)]:px-[var(--fx-table-cell-padding-x,0.75rem)] [:where(&_th)]:py-[var(--fx-table-cell-padding-y,0.625rem)] ' +
  '[:where(&_td)]:border-b [:where(&_td)]:border-fx-border [:where(&_td)]:px-[var(--fx-table-cell-padding-x,0.75rem)] ' +
  '[:where(&_td)]:py-[var(--fx-table-cell-padding-y,0.625rem)]';

/** A header cell that sorts on click (`th[fxSortable]`): the whole cell is the click target. */
export const TABLE_SORTABLE_CELL =
  'cursor-pointer select-none transition-colors hover:bg-[color-mix(in_oklab,currentColor_7%,transparent)] ' +
  'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--fx-ring-color)';

const TABLE_CAPTION = 'pb-3';
const TABLE_TOOLBAR = 'flex items-center gap-3';

/** Building block for flxg table components. Class groups used by `table.html`. */
export const TABLE_STYLES = {
  root: TABLE_ROOT,
  header: TABLE_HEADER_CELL,
  headerInner: TABLE_HEADER_INNER,
  cell: TABLE_CELL,
  detail: TABLE_DETAIL,
  detailRow: TABLE_DETAIL_ROW,
  detailInner: TABLE_DETAIL_INNER,
  detailContent: TABLE_DETAIL_CONTENT,
  empty: TABLE_EMPTY,
  align: TABLE_ALIGN,
  padding: TABLE_CELL_PADDING,
  justify: TABLE_SORT_JUSTIFY,
  sortButton: TABLE_SORT_BUTTON,
  sortIndex: TABLE_SORT_INDEX,
  caption: TABLE_CAPTION,
  template: TABLE_TEMPLATE_ROOT,
  scroll: TABLE_SCROLL,
  toolbar: TABLE_TOOLBAR,
};

/** An editable cell (`td[fxEditableCell]`): focusable and clickable. */
export const TABLE_EDITABLE_CELL =
  'cursor-pointer hover:bg-fx-bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--fx-ring-color)';
/**
 * The cell while its editor is open: the input shows the focus ring, not the cell. The editor fills the cell box
 * instead of padding it (a control is as high as the padded row text) and has no intrinsic width (`w-0 min-w-full`),
 * so opening it does not resize the columns.
 */
export const TABLE_EDITING_CELL =
  'p-0! outline-none [&>*]:block [&>*]:w-0 [&>*]:min-w-full [&>fx-cell-editor>*]:w-full';

/**
 * A reorderable header cell (`th[fxReorderableColumn]`): grab cursor, the placeholder dims, the drag preview
 * (a clone of the cell inside `body`) gets a surface and shadow.
 */
export const TABLE_REORDERABLE_CELL =
  'cursor-grab [&.cdk-drag-placeholder]:opacity-40 [&.cdk-drag-preview]:cursor-grabbing ' +
  // The CDK resets the preview (`@layer cdk-resets` wins over utilities), so these need `!`.
  '[&.cdk-drag-preview]:bg-fx-bg-muted! [&.cdk-drag-preview]:text-fx-fg! [&.cdk-drag-preview]:shadow-lg! ' +
  '[&.cdk-drag-preview]:text-[length:var(--fx-table-font-size,0.875rem)]! [&.cdk-drag-preview]:px-(--fx-table-cell-padding-x,0.75rem)! [&.cdk-drag-preview]:py-(--fx-table-cell-padding-y,0.625rem)! ' +
  'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--fx-ring-color)';
