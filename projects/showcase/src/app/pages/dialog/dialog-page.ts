import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SC_DOC } from '../../shared';
import { INLINE_DIALOG_API } from './dialog-page-inline.api';
import { DIALOG_API, DIALOG_REF_API, CONFIRM_API } from './dialog-page.api';
import { DialogOpenExample } from './examples/open.example';
import { DialogConfirmExample } from './examples/confirm.example';
import { DialogDangerExample } from './examples/danger.example';
import { DialogDisableCloseExample } from './examples/disable-close.example';
import { DialogInlineExample } from './examples/inline.example';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SC_DOC,
    DialogOpenExample,
    DialogConfirmExample,
    DialogDangerExample,
    DialogDisableCloseExample,
    DialogInlineExample,
  ],
  templateUrl: './dialog-page.html',
})
export default class DialogPage {
  protected readonly dialogApi = DIALOG_API;
  protected readonly refApi = DIALOG_REF_API;
  protected readonly inlineApi = INLINE_DIALOG_API;
  protected readonly confirmApi = CONFIRM_API;
}
