import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FxButton } from '@flxgde/ui/button';
import { FxToast } from '@flxgde/ui/toast';

@Component({
  selector: 'sc-toast-severities-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxButton],
  template: `
    <button
      fxButton
      severity="success"
      (click)="toast.success('Saved', 'Your changes were applied.')"
    >
      Success
    </button>
    <button
      fxButton
      severity="info"
      (click)="toast.info('Heads up', 'A new version is available.')"
    >
      Info
    </button>
    <button fxButton severity="warn" (click)="toast.warn('Warning', 'Storage is almost full.')">
      Warn
    </button>
    <button fxButton severity="danger" (click)="toast.error('Error', 'Saving failed.')">
      Error
    </button>
  `,
})
export class ToastSeveritiesExample {
  protected readonly toast = inject(FxToast);
}
