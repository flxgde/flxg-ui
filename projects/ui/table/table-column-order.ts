import { FxTableColumn } from './column';

/**
 * The columns in the order of `order` (the `columnOrder` of the state). Selection and expansion columns keep their
 * slot; the other columns are sorted by `order`, unknown fields in `order` are ignored and columns missing from it
 * follow in their original order.
 */
export function orderColumns<C extends FxTableColumn>(
  columns: readonly C[],
  order: readonly string[] | undefined,
): readonly C[] {
  if (!order?.length) return columns;
  const rank = (column: C) => {
    const index = order.indexOf(column.field);
    return index < 0 ? order.length : index;
  };
  const movable = columns.filter((c) => !c.type).sort((a, b) => rank(a) - rank(b));
  let next = 0;
  return columns.map((column) => (column.type ? column : movable[next++]));
}
