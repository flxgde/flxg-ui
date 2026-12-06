import { fxEquals, getPath, FxOptionItem } from '@flxgde/ui';
import { fxFormat } from '@flxgde/ui/private';

const isObject = (v: unknown): v is object => typeof v === 'object' && v !== null;

/** Index of the first option equal to a value, `items.length` when there is none. */
function optionIndex(items: readonly FxOptionItem[], dataKey?: string): (v: unknown) => number {
  const byPrimitive = new Map<unknown, number>();
  const byKey = new Map<unknown, number>();
  const linear: { value: unknown; index: number }[] = [];
  items.forEach((item, index) => {
    const key = dataKey && isObject(item.value) ? getPath(item.value, dataKey) : undefined;
    if (!isObject(item.value)) {
      if (!byPrimitive.has(item.value)) byPrimitive.set(item.value, index);
    } else if (dataKey && !isObject(key)) {
      if (!byKey.has(key)) byKey.set(key, index);
    } else linear.push({ value: item.value, index });
  });
  return (v) => {
    if (!isObject(v)) return byPrimitive.get(v) ?? items.length;
    const key = dataKey ? getPath(v, dataKey) : undefined;
    if (dataKey && !isObject(key)) return byKey.get(key) ?? items.length;
    return linear.find((r) => fxEquals(r.value, v, dataKey))?.index ?? items.length;
  };
}

/** Keeps the value in the order of the options; values without option go last. */
export function orderByOptions(
  value: readonly unknown[],
  items: readonly FxOptionItem[],
  dataKey?: string,
): unknown[] {
  // Rank of each value computed once (not inside the comparator); values without option go last.
  const lookup = optionIndex(items, dataKey);
  return value
    .map((v) => ({ v, rank: lookup(v) }))
    .sort((a, b) => a.rank - b.rank)
    .map((entry) => entry.v);
}

/** Text of the trigger for more selected options than `maxSelectedLabels`. */
export function summaryLabel(template: string, count: number): string {
  return fxFormat(template, [count]);
}
