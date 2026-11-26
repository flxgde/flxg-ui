import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SC_DOC } from '../../shared';
import { InputBasicExample } from './examples/basic.example';
import { InputFluidExample } from './examples/fluid.example';
import { InputSizesExample } from './examples/sizes.example';
import { InputStatesExample } from './examples/states.example';
import { INPUT_API } from './input-page.api';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, InputBasicExample, InputSizesExample, InputFluidExample, InputStatesExample],
  templateUrl: './input-page.html',
})
export default class InputPage {
  protected readonly api = INPUT_API;
}
