import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxSpinner } from '@flxg/ui/spinner';
import { SC_DOC } from '../../shared';
import { SPINNER_CODE, SPINNER_API } from './spinner-page.examples';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, FxSpinner],
  templateUrl: './spinner-page.html',
})
export default class SpinnerPage {
  protected readonly code = SPINNER_CODE;

  protected readonly api = SPINNER_API;
}
