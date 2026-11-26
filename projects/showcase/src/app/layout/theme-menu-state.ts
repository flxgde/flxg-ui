import { Injectable, signal } from '@angular/core';

/**
 * Link between the top bar button and the lazily loaded `ThemeMenu`: the top bar must not reference the menu class
 * (that would pull it into the initial bundle), so it talks to it through this tiny service.
 */
@Injectable({ providedIn: 'root' })
export class ThemeMenuState {
  /** A toggle request (new object per click); the menu applies it as soon as it exists. */
  readonly request = signal<{ origin: HTMLElement } | null>(null);
  /** Whether the popover is open (for `aria-expanded` on the button). */
  readonly isOpen = signal(false);
  /** Becomes true on the first click and loads the menu chunk. */
  readonly requested = signal(false);

  toggle(origin: HTMLElement): void {
    this.requested.set(true);
    this.request.set({ origin });
  }
}
