import { fxEquals } from '@flxg/ui';
import { fxFormat } from '@flxg/ui/private';
import { FxOptionItem } from '@flxg/ui/listbox';

/** Keeps the value in the order of the options; values without option go last. */
export function orderByOptions(
  value: readonly unknown[],
  items: readonly FxOptionItem[],
  dataKey?: string,
): unknown[] {
  const rank = (v: unknown) => {
    const i = items.findIndex((item) => fxEquals(item.value, v, dataKey));
    return i < 0 ? items.length : i;
  };
  return [...value].sort((a, b) => rank(a) - rank(b));
}

/** Text of the trigger for more selected options than `maxSelectedLabels`. */
export function summaryLabel(template: string, count: number): string {
  return fxFormat(template, [count]);
}
