/** Number of pages for `total` records; at least 1. */
export function pageCount(total: number, rows: number): number {
  return Math.max(1, Math.ceil(total / rows));
}

/** `first` aligned to the start of an existing page: stays valid when the result size shrinks. */
export function clampFirst(first: number, total: number, rows: number | undefined): number {
  if (!rows) return 0;
  const last = (pageCount(total, rows) - 1) * rows;
  return Math.min(Math.max(0, first), last);
}

/** The (0-based) page numbers shown as buttons: a window of `size` pages around `current`. */
export function pageWindow(current: number, count: number, size: number): number[] {
  const length = Math.min(size, count);
  const start = Math.min(Math.max(0, current - Math.floor(length / 2)), count - length);
  return Array.from({ length }, (_, i) => start + i);
}

/** Fills `{first}`, `{last}`, `{totalRecords}`, `{currentPage}`, `{totalPages}` and `{rows}`. */
export function formatReport(template: string, first: number, rows: number, total: number): string {
  const values: Record<string, number> = {
    first: total ? first + 1 : 0,
    last: Math.min(first + rows, total),
    totalRecords: total,
    currentPage: Math.floor(first / rows) + 1,
    totalPages: pageCount(total, rows),
    rows,
  };
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}
