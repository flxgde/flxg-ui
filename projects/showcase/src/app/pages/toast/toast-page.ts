import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FxButton } from '@flxg/ui/button';
import { FxToast } from '@flxg/ui/toast';
import { SC_DOC } from '../../shared';
import { TOAST_API, TOAST_CODE } from './toast-page.examples';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, FxButton],
  templateUrl: './toast-page.html',
})
export default class ToastPage {
  protected readonly toast = inject(FxToast);
  protected readonly code = TOAST_CODE;
  protected readonly api = TOAST_API;
}
