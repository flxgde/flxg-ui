import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SC_DOC } from '../../shared';
import { SPINNER_API } from './spinner-page.api';
import { SpinnerSizesExample } from './examples/sizes.example';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, SpinnerSizesExample],
  templateUrl: './spinner-page.html',
})
export default class SpinnerPage {
  protected readonly api = SPINNER_API;
}
