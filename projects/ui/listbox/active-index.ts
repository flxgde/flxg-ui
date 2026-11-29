import { Signal, WritableSignal, effect, untracked } from '@angular/core';
import { ListKeyManager } from '@angular/cdk/a11y';
import { fxEquals } from '@flxg/ui';
import { FxOptionItem } from './listbox.types';

/**
 * Where the option that was active before `items` was rebuilt is now, or -1 when it is gone.
 * Items are recreated whenever options, query or selection change, so they are matched by value.
 */
export function indexOfActive(items: readonly FxOptionItem[], active: FxOptionItem | null): number {
  return active ? items.findIndex((item) => fxEquals(item.value, active.value)) : -1;
}

/**
 * Mirrors the key manager's active index into `activeIndex` and, when `items` change, keeps the
 * highlighted option (not its position). Needs an injection context.
 */
export function trackActiveItem(
  items: Signal<readonly FxOptionItem[]>,
  keys: ListKeyManager<FxOptionItem>,
  activeIndex: WritableSignal<number>,
): void {
  keys.change.subscribe((index) => activeIndex.set(index));
  effect(() => {
    const next = items();
    untracked(() => {
      if (!keys.activeItem) return;
      const index = indexOfActive(next, keys.activeItem);
      keys.updateActiveItem(index);
      activeIndex.set(index);
    });
  });
}
