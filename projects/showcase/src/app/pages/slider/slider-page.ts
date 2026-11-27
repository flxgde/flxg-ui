import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SC_DOC } from '../../shared';
import { SliderBasicExample } from './examples/basic.example';
import { SliderFormsExample } from './examples/forms.example';
import { SliderRangeExample } from './examples/range.example';
import { SliderStatesExample } from './examples/states.example';
import { SliderStepExample } from './examples/step.example';
import { SliderVerticalExample } from './examples/vertical.example';
import { SLIDER_API } from './slider-page.api';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SC_DOC,
    SliderBasicExample,
    SliderRangeExample,
    SliderStepExample,
    SliderVerticalExample,
    SliderStatesExample,
    SliderFormsExample,
  ],
  templateUrl: './slider-page.html',
})
export default class SliderPage {
  protected readonly api = SLIDER_API;
}
