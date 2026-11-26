import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SC_DOC } from '../../shared';
import { PROGRESSBAR_API } from './progressbar-page.api';
import { ProgressbarBasicExample } from './examples/basic.example';
import { ProgressbarHeightExample } from './examples/height.example';
import { ProgressbarIndeterminateExample } from './examples/indeterminate.example';
import { ProgressbarOptionsExample } from './examples/options.example';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SC_DOC,
    ProgressbarBasicExample,
    ProgressbarIndeterminateExample,
    ProgressbarOptionsExample,
    ProgressbarHeightExample,
  ],
  templateUrl: './progressbar-page.html',
})
export default class ProgressbarPage {
  protected readonly api = PROGRESSBAR_API;
}
