import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxButton } from '@flxg/ui/button';
import {
  FxStep,
  FxStepContent,
  FxStepList,
  FxStepPanel,
  FxStepPanels,
  FxStepper,
} from '@flxg/ui/stepper';

@Component({
  selector: 'sc-stepper-basic-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxButton, FxStepper, FxStepList, FxStep, FxStepPanels, FxStepPanel, FxStepContent],
  template: `
    <fx-stepper [(value)]="basic" class="w-full">
      <fx-step-list>
        <fx-step [value]="1">Header I</fx-step>
        <fx-step [value]="2">Header II</fx-step>
        <fx-step [value]="3">Header III</fx-step>
      </fx-step-list>
      <fx-step-panels>
        <fx-step-panel [value]="1">
          <ng-template fxStepContent let-activateCallback="activateCallback">
            <p class="mt-0 text-sm">Content I</p>
            <button fxButton (click)="activateCallback(2)">Next</button>
          </ng-template>
        </fx-step-panel>
        <fx-step-panel [value]="2">
          <ng-template fxStepContent let-activateCallback="activateCallback">
            <p class="mt-0 text-sm">Content II</p>
            <div class="flex gap-2">
              <button fxButton variant="outlined" (click)="activateCallback(1)">Back</button>
              <button fxButton (click)="activateCallback(3)">Next</button>
            </div>
          </ng-template>
        </fx-step-panel>
        <fx-step-panel [value]="3">
          <ng-template fxStepContent let-activateCallback="activateCallback">
            <p class="mt-0 text-sm">Content III</p>
            <button fxButton variant="outlined" (click)="activateCallback(2)">Back</button>
          </ng-template>
        </fx-step-panel>
      </fx-step-panels>
    </fx-stepper>
  `,
})
export class StepperBasicExample {
  protected readonly basic = signal<number | undefined>(1);
}
