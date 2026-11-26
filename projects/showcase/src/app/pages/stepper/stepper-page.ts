import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxButton } from '@flxg/ui/button';
import { FxInput } from '@flxg/ui/input';
import {
  FxStep,
  FxStepContent,
  FxStepList,
  FxStepPanel,
  FxStepPanels,
  FxStepper,
} from '@flxg/ui/stepper';
import { SC_DOC } from '../../shared';
import { STEPPER_API, STEPPER_CODE } from './stepper-page.examples';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SC_DOC,
    FxButton,
    FxInput,
    FxStepper,
    FxStepList,
    FxStep,
    FxStepPanels,
    FxStepPanel,
    FxStepContent,
  ],
  templateUrl: './stepper-page.html',
})
export default class StepperPage {
  protected readonly basic = signal<number | undefined>(1);
  protected readonly linear = signal<number | undefined>(1);
  protected readonly wizard = signal<number | undefined>(1);
  protected readonly many = signal<number | undefined>(1);
  protected readonly steps = [1, 2, 3, 4, 5, 6, 7, 8];
  protected readonly name = signal('');
  protected readonly email = signal('');
  protected readonly code = STEPPER_CODE;
  protected readonly api = STEPPER_API;
}
