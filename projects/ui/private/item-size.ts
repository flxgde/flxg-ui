import { numberAttribute } from '@angular/core';

/**
 * Default row height in px of option lists (`virtualScrollItemSize` of listbox, select, multiselect).
 * Building block, not part of the documented API.
 */
export const FX_OPTION_ITEM_SIZE = 36;

/**
 * Input transform for a row height in px: a number or numeric string, `fallback` for anything that is not a
 * positive number (`NaN`, `0`, negative). Building block, not part of the documented API.
 */
export function fxItemSizeAttribute(fallback: number): (value: unknown) => number {
  return (value) => {
    const size = numberAttribute(value, fallback);
    return size > 0 ? size : fallback;
  };
}
