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

@Component({
  selector: 'sc-stepper-wizard-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FxButton,
    FxInput,
    FxStepper,
    FxStepList,
    FxStep,
    FxStepPanels,
    FxStepPanel,
    FxStepContent,
  ],
  template: `
    <fx-stepper [(value)]="wizard" class="w-full">
      <fx-step-list>
        <fx-step [value]="1">Name</fx-step>
        <fx-step [value]="2">Email</fx-step>
        <fx-step [value]="3">Review</fx-step>
      </fx-step-list>
      <fx-step-panels>
        <fx-step-panel [value]="1">
          <ng-template fxStepContent let-activateCallback="activateCallback">
            <div class="flex max-w-xs flex-col gap-3">
              <label class="flex flex-col gap-1.5 text-sm">
                Name
                <input
                  fxInput
                  fluid
                  #nameInput
                  [value]="name()"
                  (input)="name.set(nameInput.value)"
                />
              </label>
              <button fxButton class="self-start" (click)="activateCallback(2)">Next</button>
            </div>
          </ng-template>
        </fx-step-panel>
        <fx-step-panel [value]="2">
          <ng-template fxStepContent let-activateCallback="activateCallback">
            <div class="flex max-w-xs flex-col gap-3">
              <label class="flex flex-col gap-1.5 text-sm">
                Email
                <input
                  fxInput
                  fluid
                  type="email"
                  #emailInput
                  [value]="email()"
                  (input)="email.set(emailInput.value)"
                />
              </label>
              <div class="flex gap-2">
                <button fxButton variant="outlined" (click)="activateCallback(1)">Back</button>
                <button fxButton (click)="activateCallback(3)">Next</button>
              </div>
            </div>
          </ng-template>
        </fx-step-panel>
        <fx-step-panel [value]="3">
          <ng-template fxStepContent let-activateCallback="activateCallback">
            <p class="mt-0 text-sm">{{ name() || '(no name)' }} – {{ email() || '(no email)' }}</p>
            <button fxButton variant="outlined" (click)="activateCallback(2)">Back</button>
          </ng-template>
        </fx-step-panel>
      </fx-step-panels>
    </fx-stepper>
  `,
})
export class StepperWizardExample {
  protected readonly wizard = signal<number | undefined>(1);
  protected readonly name = signal('');
  protected readonly email = signal('');
}
