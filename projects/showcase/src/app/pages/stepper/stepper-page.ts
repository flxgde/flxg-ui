import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SC_DOC } from '../../shared';
import { STEPPER_API } from './stepper-page.api';
import { StepperBasicExample } from './examples/basic.example';
import { StepperLinearExample } from './examples/linear.example';
import { StepperManyExample } from './examples/many.example';
import { StepperWizardExample } from './examples/wizard.example';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SC_DOC,
    StepperBasicExample,
    StepperLinearExample,
    StepperWizardExample,
    StepperManyExample,
  ],
  templateUrl: './stepper-page.html',
})
export default class StepperPage {
  protected readonly api = STEPPER_API;
}
