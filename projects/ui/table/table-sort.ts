import { getPath } from '@flxg/ui/private';

/** `1` = ascending, `-1` = descending. */
export type FxSortOrder = 1 | -1;

/** One sorted column, like PrimeNG's `SortMeta`. */
export interface FxSortMeta {
  field: string;
  order: FxSortOrder;
}

/**
 * Replaces the built-in sorting (`<fx-table [customSort]="fn">`). Called with the table's `value` and the active
 * sort columns (never empty). Return the sorted rows; do not mutate `rows`.
 */
export type FxTableCustomSort<T = unknown> = (
  rows: readonly T[],
  sort: readonly FxSortMeta[],
) => readonly T[];

/** `null`, `undefined`, `NaN` and invalid dates count as empty. */
function isEmpty(value: unknown): boolean {
  if (value == null) return true;
  if (typeof value === 'number') return Number.isNaN(value);
  return value instanceof Date && Number.isNaN(value.getTime());
}

function compareValues(a: unknown, b: unknown, collator: Intl.Collator): number {
  const numeric = (v: unknown) => typeof v === 'number' || typeof v === 'bigint';
  if (numeric(a) && numeric(b)) {
    const x = a as number | bigint;
    const y = b as number | bigint;
    return x < y ? -1 : x > y ? 1 : 0;
  }
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  if (typeof a === 'boolean' && typeof b === 'boolean') return Number(a) - Number(b);
  return collator.compare(String(a), String(b));
}

/** Empty values sort before any value when `order` is `1`, after it when `-1`. */
function emptyOrder(emptyX: boolean, emptyY: boolean, order: FxSortOrder): number {
  if (emptyX === emptyY) return 0;
  return emptyX ? -order : order;
}

/**
 * Returns a sorted copy of `rows` (stable: ties keep their original order). `sort` is applied left to right, later
 * entries break ties of earlier ones. Strings use `collator`. Empty values count as smaller than any value like in
 * PrimeNG (first when ascending, last when descending); with `emptyLast` they are last in both directions.
 */
export function sortRows<T>(
  rows: readonly T[],
  sort: readonly FxSortMeta[],
  collator: Intl.Collator,
  emptyLast = false,
): T[] {
  const entries = rows.map((row, index) => ({
    row,
    index,
    keys: sort.map((meta) => getPath(row, meta.field)),
  }));
  entries.sort((a, b) => {
    for (let i = 0; i < sort.length; i++) {
      const x = a.keys[i];
      const y = b.keys[i];
      const emptyX = isEmpty(x);
      const emptyY = isEmpty(y);
      const result =
        emptyX || emptyY
          ? emptyOrder(emptyX, emptyY, emptyLast ? -1 : sort[i].order)
          : sort[i].order * compareValues(x, y, collator);
      if (result !== 0) return result;
    }
    return a.index - b.index;
  });
  return entries.map((entry) => entry.row);
}

/** The `aria-sort` value of a sortable column with the given sort order (`undefined` = not sorted). */
export function ariaSortOf(order: FxSortOrder | undefined): 'ascending' | 'descending' | 'none' {
  return order === 1 ? 'ascending' : order === -1 ? 'descending' : 'none';
}

/** How a header click changes the sort. */
export interface FxSortClick {
  /** Add / toggle the column in the multi sort list instead of replacing it (ctrl / meta click). */
  additive: boolean;
  /** After descending, remove the sort instead of starting over with ascending. */
  removable: boolean;
}

/** The sort list after a click on `field`: ascending, descending, then (removable) none. */
export function nextSortMeta(
  current: readonly FxSortMeta[],
  field: string,
  { additive, removable }: FxSortClick,
): FxSortMeta[] {
  const cycle = (order: FxSortOrder | undefined): FxSortOrder | undefined =>
    order === undefined ? 1 : order === 1 ? -1 : removable ? undefined : 1;
  if (!additive) {
    const only = current.length === 1 && current[0].field === field ? current[0].order : undefined;
    const order = cycle(only);
    return order ? [{ field, order }] : [];
  }
  const existing = current.find((meta) => meta.field === field);
  if (!existing) return [...current, { field, order: 1 }];
  const order = cycle(existing.order);
  return order
    ? current.map((meta) => (meta === existing ? { field, order } : meta))
    : current.filter((meta) => meta !== existing);
}
