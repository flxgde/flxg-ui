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
 * Builds a membership test for `values` once (O(1) per call instead of a linear `fxEquals` scan). Same
 * semantics as `fxEquals`: with `dataKey` objects match by that property, otherwise by deep equality
 * (only objects without a usable key fall back to the linear scan).
 */
export function selectedLookup(
  values: readonly unknown[] | null | undefined,
  dataKey?: string,
): (value: unknown) => boolean {
  const list = values ?? [];
  const keys = new Set<unknown>();
  const primitives = new Set<unknown>();
  const objects: unknown[] = [];
  for (const v of list) {
    if (!isObject(v)) primitives.add(v);
    else if (dataKey && !isObject(getPath(v, dataKey))) keys.add(getPath(v, dataKey));
    else objects.push(v);
  }
  return (value) => {
    if (!isObject(value)) return primitives.has(value);
    if (dataKey) {
      const key = getPath(value, dataKey);
      if (!isObject(key)) return keys.has(key);
    }
    return objects.some((v) => fxEquals(v, value, dataKey));
  };
}
