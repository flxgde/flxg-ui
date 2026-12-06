import { FxOptionItem } from '@flxgde/ui';
import { fxFormat, indexLookup } from '@flxgde/ui/private';

/** Keeps the value in the order of the options; values without option go last. */
export function orderByOptions(
  value: readonly unknown[],
  items: readonly FxOptionItem[],
  dataKey?: string,
): unknown[] {
  // Rank of each value computed once (not inside the comparator); values without option go last.
  const lookup = indexLookup(
    items.map((item) => item.value),
    dataKey,
  );
  const rank = (v: unknown) => {
    const index = lookup(v);
    return index < 0 ? items.length : index;
  };
  return value
    .map((v) => ({ v, rank: rank(v) }))
    .sort((a, b) => a.rank - b.rank)
    .map((entry) => entry.v);
}

/** Text of the trigger for more selected options than `maxSelectedLabels`. */
export function summaryLabel(template: string, count: number): string {
  return fxFormat(template, [count]);
}
