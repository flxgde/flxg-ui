import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  ElementRef,
  computed,
  inject,
} from '@angular/core';
import { injectFxConfig } from '@flxgde/ui';
import { FxToastStore } from './toast.store';
import { FxToastItem } from './toast-item';
import { TOAST_STACK } from './toast.styles';

/** Stack of toasts inside the global overlay. Created on demand by `FxToast`. */
@Component({
  selector: 'fx-toast-container',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxToastItem],
  host: {
    '[class]': 'classes()',
    '(document:keydown.escape)': 'dismissNewest($event)',
    '(focusin)': 'rememberOrigin($event)',
  },
  template: `
    @for (message of store.messages(); track message.id) {
      <div
        class="grid grid-rows-[1fr] transition-[grid-template-rows,opacity,translate,margin] duration-fx-slow ease-fx-out"
        animate.leave="grid-rows-[0fr]! translate-y-2 -my-1 opacity-0 ease-fx-in!"
      >
        <fx-toast-item
          class="min-h-0"
          [message]="message"
          [attr.data-toast-id]="message.id"
          (closeRequested)="close(message.id)"
          (hold)="store.hold(message.id, $event)"
        />
      </div>
    }
  `,
})
export class FxToastContainer {
  protected readonly store = inject(FxToastStore);
  private readonly position = injectFxConfig().toast.position;

  private readonly document = inject(DOCUMENT);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  /** Where the focus came from when it entered the stack; it goes back there when the last focused toast closes. */
  private origin: HTMLElement | null = null;

  protected readonly classes = computed(
    () =>
      `pointer-events-none flex w-[var(--fx-toast-width,22rem)] max-w-[calc(100vw-2rem)] gap-2 ${TOAST_STACK[this.position]}`,
  );

  /**
   * Escape closes the toast that contains focus, otherwise the newest one. Ignored when it was handled already
   * or another overlay (dialog, menu, …) is open.
   */
  protected dismissNewest(event: Event): void {
    const messages = this.store.messages();
    if (!messages.length || event.defaultPrevented) return;
    const pane = this.host.closest('.cdk-overlay-pane');
    if ([...this.document.querySelectorAll('.cdk-overlay-pane')].some((other) => other !== pane))
      return;
    const focused = (this.document.activeElement as Element | null)?.closest('[data-toast-id]');
    const id = focused ? Number(focused.getAttribute('data-toast-id')) : messages.at(-1)!.id;
    this.close(id);
  }

  protected rememberOrigin(event: FocusEvent): void {
    const from = event.relatedTarget;
    if (from instanceof HTMLElement && !this.host.contains(from)) this.origin = from;
  }

  /** Dismisses a toast. If it held focus, focus moves to the next remaining toast, else back to where it came from. */
  protected close(id: number): void {
    const item = this.host.querySelector(`[data-toast-id="${id}"]`);
    const hadFocus = !!item?.contains(this.document.activeElement);
    const list = this.store.messages();
    const index = list.findIndex((m) => m.id === id);
    const nextId = (list[index + 1] ?? list[index - 1])?.id;
    this.store.dismiss(id);
    if (!hadFocus) return;
    if (nextId === undefined) {
      if (this.origin?.isConnected) this.origin.focus();
      this.origin = null;
      return;
    }
    this.host
      .querySelector<HTMLElement>(
        `[data-toast-id="${nextId}"] :is(button, [tabindex]:not([tabindex="-1"]))`,
      )
      ?.focus();
  }
}
