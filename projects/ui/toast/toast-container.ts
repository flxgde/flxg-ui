import { ChangeDetectionStrategy, Component, ElementRef, computed, inject } from '@angular/core';
import { injectFxConfig } from '@flxg/ui';
import { FxToastStore } from './toast.store';
import { FxToastItem } from './toast-item';
import { TOAST_STACK } from './toast.styles';

/** Stack of toasts inside the global overlay. Created on demand by `FxToast`. */
@Component({
  selector: 'fx-toast-container',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxToastItem],
  host: { '[class]': 'classes()', '(document:keydown.escape)': 'dismissNewest($event)' },
  template: `
    @for (message of store.messages(); track message.id) {
      <div
        class="grid grid-rows-[1fr] transition-[grid-template-rows,opacity,translate,margin] duration-fx-slow ease-fx-out"
        animate.leave="grid-rows-[0fr]! translate-y-2 -my-1 opacity-0 ease-fx-in!"
      >
        <fx-toast-item
          class="min-h-0"
          [message]="message"
          (dismiss)="store.dismiss(message.id)"
          (hold)="store.hold(message.id, $event)"
        />
      </div>
    }
  `,
})
export class FxToastContainer {
  protected readonly store = inject(FxToastStore);
  private readonly position = injectFxConfig().toast.position;

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly classes = computed(
    () =>
      `pointer-events-none flex w-[var(--fx-toast-width,22rem)] max-w-[calc(100vw-2rem)] gap-2 ${TOAST_STACK[this.position]}`,
  );

  /** Escape closes the newest toast unless it was handled already or another overlay (dialog, menu, …) is open. */
  protected dismissNewest(event: Event): void {
    const newest = this.store.messages().at(-1);
    if (!newest || event.defaultPrevented) return;
    const pane = this.host.closest('.cdk-overlay-pane');
    if ([...document.querySelectorAll('.cdk-overlay-pane')].some((other) => other !== pane)) return;
    this.store.dismiss(newest.id);
  }
}
