import { fxEquals } from '@flxgde/ui';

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
