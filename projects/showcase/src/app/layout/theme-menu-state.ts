import { Injectable, computed, signal } from '@angular/core';
import type { FxPopover } from '@flxgde/ui/popover'; // type-only: keeps the popover out of the initial bundle

/**
 * Link between the top bar button and the lazily loaded `ThemeMenu`: the top bar must not reference the menu class
 * (that would pull it into the initial bundle), so it talks to it through this tiny service.
 */
@Injectable({ providedIn: 'root' })
export class ThemeMenuState {
  private readonly popover = signal<FxPopover | null>(null);
  private pendingOrigin: HTMLElement | null = null;

  /** Becomes true on the first click and loads the menu chunk. */
  readonly requested = signal(false);
  /** Whether the popover is open (for `aria-expanded` on the button). */
  readonly isOpen = computed(() => this.popover()?.isOpen() ?? false);

  /** Toggles the menu; the very first click waits until the lazy menu has registered itself. */
  toggle(origin: HTMLElement): void {
    this.requested.set(true);
    const popover = this.popover();
    if (popover) popover.toggle(origin);
    else this.pendingOrigin = origin;
  }

  /** Called by `ThemeMenu` once its popover exists; performs a click that arrived before. */
  register(popover: FxPopover): void {
    this.popover.set(popover);
    if (this.pendingOrigin) popover.toggle(this.pendingOrigin);
    this.pendingOrigin = null;
  }
}
