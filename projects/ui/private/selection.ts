import { fxEquals, getPath } from '@flxgde/ui';

/** `value` (single) or one of its entries (multiple) equals `optionValue`. */
export function isSelected(
  value: unknown,
  optionValue: unknown,
  multiple: boolean,
  dataKey?: string,
): boolean {
  if (multiple) {
    return Array.isArray(value) && value.some((v) => fxEquals(v, optionValue, dataKey));
  }
  return value !== null && value !== undefined && fxEquals(value, optionValue, dataKey);
}

/** New array with `optionValue` added, or removed when it is already in `current`. */
export function toggleValue(
  current: readonly unknown[] | null | undefined,
  optionValue: unknown,
  dataKey?: string,
): unknown[] {
  const list = current ?? [];
  return list.some((v) => fxEquals(v, optionValue, dataKey))
    ? list.filter((v) => !fxEquals(v, optionValue, dataKey))
    : [...list, optionValue];
}

const isObject = (v: unknown): v is object => typeof v === 'object' && v !== null;

/**
 * Builds an index lookup for `values` once (O(1) per call instead of a linear `fxEquals` scan): the index of the first
 * equal entry, `-1` for none or when `values` is no array. Same semantics as `fxEquals` (with `dataKey` objects match
 * by that property, otherwise by deep equality; only objects without a usable key fall back to the linear scan),
 * except that `NaN` matches `NaN`.
 */
export function indexLookup(values: unknown, dataKey?: string): (value: unknown) => number {
  const byValue = new Map<unknown, number>();
  const byKey = new Map<unknown, number>();
  const objects: { value: unknown; index: number }[] = [];
  (Array.isArray(values) ? values : []).forEach((value: unknown, index) => {
    const key = dataKey && isObject(value) ? getPath(value, dataKey) : undefined;
    if (!isObject(value)) {
      if (!byValue.has(value)) byValue.set(value, index);
    } else if (dataKey && !isObject(key)) {
      if (!byKey.has(key)) byKey.set(key, index);
    } else objects.push({ value, index });
  });
  return (value) => {
    if (!isObject(value)) return byValue.get(value) ?? -1;
    const key = dataKey ? getPath(value, dataKey) : undefined;
    if (dataKey && !isObject(key)) return byKey.get(key) ?? -1;
    return objects.find((o) => fxEquals(o.value, value, dataKey))?.index ?? -1;
  };
}

/** Membership test for `values`, see `indexLookup`. */
export function selectedLookup(values: unknown, dataKey?: string): (value: unknown) => boolean {
  const lookup = indexLookup(values, dataKey);
  return (value) => lookup(value) >= 0;
}
