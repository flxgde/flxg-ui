import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FxButton } from '@flxg/ui/button';
import { FxConfirm } from '@flxg/ui/confirm';
import { FxDialog, FxDialogContent, FxDialogFooter, FxInlineDialog } from '@flxg/ui/dialog';
import { FxInput } from '@flxg/ui/input';
import { SC_DOC } from '../../shared';
import { DIALOG_CODE, DIALOG_API, CONFIRM_API, DIALOG_REF_API } from './dialog-page.examples';
import { INLINE_DIALOG_API } from './inline-dialog.examples';
import { EditUserDialog, User } from './edit-user-dialog';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, FxButton, FxInlineDialog, FxDialogContent, FxDialogFooter, FxInput],
  templateUrl: './dialog-page.html',
})
export default class DialogPage {
  private readonly dialog = inject(FxDialog);
  private readonly confirmService = inject(FxConfirm);

  protected readonly user = signal<User>({ name: 'Ada Lovelace' });
  protected readonly inlineOpen = signal(false);
  protected readonly inlineApi = INLINE_DIALOG_API;
  protected readonly lastAnswer = signal<string>('–');
  protected readonly code = DIALOG_CODE;
  protected readonly dialogApi = DIALOG_API;
  protected readonly refApi = DIALOG_REF_API;
  protected readonly confirmApi = CONFIRM_API;

  protected async edit(disableClose = false): Promise<void> {
    const ref = this.dialog.open<EditUserDialog, User, User>(EditUserDialog, {
      data: this.user(),
      disableClose,
    });
    const result = await ref.closed;
    if (result) this.user.set(result);
  }

  protected async confirm(danger: boolean): Promise<void> {
    const ok = await this.confirmService.confirm(
      danger
        ? {
            header: 'Delete entry?',
            message: 'This cannot be undone.',
            severity: 'danger',
            acceptLabel: 'Delete',
          }
        : { header: 'Apply changes?', message: 'Settings take effect immediately.' },
    );
    this.lastAnswer.set(ok ? 'accepted' : 'rejected');
  }
}
