import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  booleanAttribute,
  effect,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { GigamenuService } from '@flxgde/gigamenu';

/** Button that opens the docs search palette; `compact` shows only the icon (phone top bar). */
@Component({
  selector: 'sc-search-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <button
      #trigger
      type="button"
      class="flex cursor-pointer items-center gap-2 rounded-fx border border-(--fx-control-border) bg-(--fx-control-bg) text-sm text-fx-fg-muted transition-colors hover:border-fx-fg-subtle hover:text-fx-fg fx-focus-ring"
      [class]="compact() ? 'px-2.5' : 'w-full px-3'"
      style="height: var(--fx-control-height-sm)"
      aria-label="Search"
      [attr.aria-keyshortcuts]="shortcutAria"
      (click)="openFromButton()"
    >
      <svg
        viewBox="0 0 16 16"
        class="size-4 shrink-0"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        aria-hidden="true"
      >
        <circle cx="7" cy="7" r="4.5" />
        <path d="m10.5 10.5 3 3" stroke-linecap="round" />
      </svg>
      @if (!compact()) {
        <span class="flex-1 text-left">Search…</span>
        <kbd
          class="rounded-fx-sm border border-fx-border bg-fx-bg-muted px-1.5 font-sans text-xs text-fx-fg-subtle"
          >{{ shortcut }}</kbd
        >
      }
    </button>
  `,
})
export class SearchButton {
  /** Icon-only variant. */
  readonly compact = input(false, { transform: booleanAttribute });
  protected readonly gigamenu = inject(GigamenuService);
  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  private restoreFocus = false;
  private readonly mac = /mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent);
  protected readonly shortcut = this.mac ? '⌘ K' : 'Ctrl K';
  protected readonly shortcutAria = this.mac ? 'Meta+K' : 'Control+K';

  constructor() {
    // Give focus back to the button when a palette opened from it closes.
    effect(() => {
      if (!this.gigamenu.isOpen() && this.restoreFocus) {
        this.restoreFocus = false;
        this.trigger().nativeElement.focus();
      }
    });
  }

  protected openFromButton(): void {
    this.restoreFocus = true;
    this.gigamenu.open();
  }
}
