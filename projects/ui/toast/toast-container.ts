import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { injectFxConfig } from '@flxg/ui';
import { FxToastStore } from './toast.store';
import { FxToastItem } from './toast-item';
import { TOAST_STACK } from './toast.styles';

/** Stack of toasts inside the global overlay. Created on demand by `FxToast`. */
@Component({
  selector: 'fx-toast-container',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxToastItem],
  host: { '[class]': 'classes()' },
  template: `
    @for (message of store.messages(); track message.id) {
      <fx-toast-item [message]="message" (dismiss)="store.dismiss(message.id)" />
    }
  `,
})
export class FxToastContainer {
  protected readonly store = inject(FxToastStore);
  private readonly position = injectFxConfig().toast.position;

  protected readonly classes = computed(
    () =>
      `pointer-events-none flex w-[var(--fx-toast-width,22rem)] max-w-[calc(100vw-2rem)] gap-2 ${TOAST_STACK[this.position]}`,
  );
}
