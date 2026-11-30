import { Injectable, inject } from '@angular/core';
import { FxDialog } from '@flxgde/ui/dialog';
import { FxConfirmDialog } from './confirm-dialog';
import { FxConfirmOptions } from './confirm.types';

/**
 * Asks the user to confirm an action. Resolves `true` on accept, `false` on reject / Escape.
 *
 * ```ts
 * if (await inject(FxConfirm).confirm({ message: 'Delete this entry?', severity: 'danger' })) {
 *   this.delete();
 * }
 * ```
 */
@Injectable({ providedIn: 'root' })
export class FxConfirm {
  private readonly dialog = inject(FxDialog);

  async confirm(options: FxConfirmOptions): Promise<boolean> {
    const ref = this.dialog.open<FxConfirmDialog, FxConfirmOptions, boolean>(FxConfirmDialog, {
      data: options,
      width: '26rem',
      ariaLabel: options.header ? undefined : options.message,
      autoFocus: '[data-fx-autofocus]',
    });
    return (await ref.closed) === true;
  }
}
