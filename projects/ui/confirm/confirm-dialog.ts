import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { injectFxConfig } from '@flxg/ui';
import { FxButton } from '@flxg/ui/button';
import { FxDialogFooter, FxDialogLayout, FxDialogRef, injectDialogData } from '@flxg/ui/dialog';
import { FxConfirmOptions } from './confirm.types';

/** Dialog content used by `FxConfirm`. */
@Component({
  selector: 'fx-confirm-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxDialogLayout, FxDialogFooter, FxButton],
  templateUrl: './confirm-dialog.html',
})
export class FxConfirmDialog {
  protected readonly labels = injectFxConfig().labels;
  protected readonly ref = inject<FxDialogRef<boolean>>(FxDialogRef);
  protected readonly options = injectDialogData<FxConfirmOptions>();
  protected readonly danger = this.options.severity === 'danger';
}
