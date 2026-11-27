import { FxTableColumn } from './column';

/**
 * The columns in the order of `order` (the `columnOrder` of the state). Selection and expansion columns and `locked`
 * fields keep their slot; the other columns are sorted by `order`, unknown fields in `order` are ignored and columns missing from it
 * follow in their original order.
 */
export function orderColumns<C extends FxTableColumn>(
  columns: readonly C[],
  order: readonly string[] | undefined,
  locked: ReadonlySet<string> = new Set(),
): readonly C[] {
  if (!order?.length) return columns;
  const rank = (column: C) => {
    const index = order.indexOf(column.field);
    return index < 0 ? order.length : index;
  };
  const movable = columns
    .filter((c) => !isFixedColumn(c, locked))
    .sort((a, b) => rank(a) - rank(b));
  let next = 0;
  return columns.map((column) => (isFixedColumn(column, locked) ? column : movable[next++]));
}

/** Columns that never move: selection / expansion columns and locked fields (`fxReorderableColumnDisabled`). */
export function isFixedColumn(column: FxTableColumn, locked: ReadonlySet<string>): boolean {
  return !!column.type || locked.has(column.field);
}
