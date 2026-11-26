import { DestroyRef, Signal, inject, signal } from '@angular/core';

/** Signal that tracks a CSS media query (`false` where `matchMedia` is unavailable). Call in an injection context. */
export function mediaQuery(query: string): Signal<boolean> {
  const list = typeof matchMedia === 'function' ? matchMedia(query) : null;
  const matches = signal(list?.matches ?? false);
  if (list) {
    const update = () => matches.set(list.matches);
    list.addEventListener('change', update);
    inject(DestroyRef).onDestroy(() => list.removeEventListener('change', update));
  }
  return matches.asReadonly();
}
