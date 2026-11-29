import { Signal, WritableSignal, effect, untracked } from '@angular/core';
import { ListKeyManager } from '@angular/cdk/a11y';
import { fxEquals } from '@flxg/ui';
import { FxOptionItem } from './listbox.types';

/**
 * Where the option that was active at `previous` before `items` was rebuilt is now, or -1 when it is gone.
 * Items are recreated whenever options, query or selection change, so they are matched by value (`dataKey` for
 * re-fetched objects); the old position wins while it still holds an equal value (duplicate values).
 */
export function indexOfActive(
  items: readonly FxOptionItem[],
  active: FxOptionItem | null,
  previous: number,
  dataKey?: string,
): number {
  if (!active) return -1;
  const same = (item: FxOptionItem | undefined) =>
    !!item && fxEquals(item.value, active.value, dataKey);
  return same(items[previous]) ? previous : items.findIndex(same);
}

/** Index of the first selected enabled option, else of the first enabled one (-1 if none). */
export function indexOfSelectedOrFirst(items: readonly FxOptionItem[]): number {
  const selected = items.findIndex((i) => i.selected && !i.disabled);
  return selected >= 0 ? selected : items.findIndex((i) => !i.disabled);
}

/**
 * Mirrors the key manager's active index into `activeIndex` and, when `items` change, keeps the
 * highlighted option (not its position). Needs an injection context.
 */
export function trackActiveItem(
  items: Signal<readonly FxOptionItem[]>,
  dataKey: Signal<string | undefined>,
  keys: ListKeyManager<FxOptionItem>,
  activeIndex: WritableSignal<number>,
): void {
  keys.change.subscribe((index) => activeIndex.set(index));
  effect(() => {
    const next = items();
    untracked(() => {
      if (!keys.activeItem) return;
      const index = indexOfActive(next, keys.activeItem, keys.activeItemIndex ?? -1, dataKey());
      // The key manager's item list is the same signal, so it already holds `next`: only the index moves.
      keys.updateActiveItem(index);
      activeIndex.set(index);
    });
  });
}
