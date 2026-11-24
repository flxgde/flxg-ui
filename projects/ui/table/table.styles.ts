export const TABLE_HOST = 'block w-full overflow-x-auto';
export const TABLE_ROOT =
  'w-full border-collapse text-left text-[length:var(--fx-table-font-size,0.875rem)] text-fx-fg';
export const TABLE_HEADER_CELL =
  'px-[var(--fx-table-cell-padding-x,0.75rem)] py-[var(--fx-table-cell-padding-y,0.625rem)] border-b border-fx-border bg-[var(--fx-table-header-bg,var(--fx-bg-muted))] font-semibold whitespace-nowrap';
export const TABLE_CELL =
  'px-[var(--fx-table-cell-padding-x,0.75rem)] py-[var(--fx-table-cell-padding-y,0.625rem)] border-b border-fx-border';
export const TABLE_EMPTY = 'px-3 py-8 text-center text-fx-fg-muted';

export const TABLE_ALIGN = {
  start: 'text-start',
  center: 'text-center',
  end: 'text-end',
} as const;
