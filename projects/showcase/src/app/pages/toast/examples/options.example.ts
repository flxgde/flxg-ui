import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FxButton } from '@flxgde/ui/button';
import { FxToast } from '@flxgde/ui/toast';

@Component({
  selector: 'sc-toast-options-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxButton],
  template: `
    <button
      fxButton
      variant="outlined"
      (click)="toast.info('Sticky', 'Stays until you close it.', { life: 0 })"
    >
      Sticky
    </button>
    <button
      fxButton
      variant="outlined"
      (click)="toast.success('Short', undefined, { life: 1500, closable: false })"
    >
      1.5 s, not closable
    </button>
    <button fxButton variant="text" severity="secondary" (click)="toast.clear()">Clear all</button>
  `,
})
export class ToastOptionsExample {
  protected readonly toast = inject(FxToast);
}
