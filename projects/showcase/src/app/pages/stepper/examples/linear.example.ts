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
  selector: 'sc-stepper-linear-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxButton, FxStepper, FxStepList, FxStep, FxStepPanels, FxStepPanel, FxStepContent],
  template: `
    <fx-stepper [(value)]="linear" linear class="w-full">
      <fx-step-list>
        <fx-step [value]="1">Account</fx-step>
        <fx-step [value]="2">Profile</fx-step>
        <fx-step [value]="3">Done</fx-step>
      </fx-step-list>
      <fx-step-panels>
        <fx-step-panel [value]="1">
          <ng-template fxStepContent let-activateCallback="activateCallback">
            <p class="mt-0 text-sm">Create the account, then continue.</p>
            <button fxButton (click)="activateCallback(2)">Next</button>
          </ng-template>
        </fx-step-panel>
        <fx-step-panel [value]="2">
          <ng-template fxStepContent let-activateCallback="activateCallback">
            <p class="mt-0 text-sm">Fill in the profile.</p>
            <div class="flex gap-2">
              <button fxButton variant="outlined" (click)="activateCallback(1)">Back</button>
              <button fxButton (click)="activateCallback(3)">Next</button>
            </div>
          </ng-template>
        </fx-step-panel>
        <fx-step-panel [value]="3"><p class="m-0 text-sm">All set.</p></fx-step-panel>
      </fx-step-panels>
    </fx-stepper>
  `,
})
export class StepperLinearExample {
  protected readonly linear = signal<number | undefined>(1);
}
