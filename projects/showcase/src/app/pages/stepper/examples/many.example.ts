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
  selector: 'sc-stepper-many-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxButton, FxStepper, FxStepList, FxStep, FxStepPanels, FxStepPanel, FxStepContent],
  template: `
    <fx-stepper [(value)]="many" class="w-full max-w-sm">
      <fx-step-list>
        @for (n of steps; track n) {
          <fx-step [value]="n">Step {{ n }}</fx-step>
        }
      </fx-step-list>
      <fx-step-panels>
        @for (n of steps; track n) {
          <fx-step-panel [value]="n">
            <ng-template fxStepContent let-activateCallback="activateCallback">
              <p class="mt-0 text-sm">Content {{ n }}</p>
              <div class="flex gap-2">
                @if (n > 1) {
                  <button fxButton variant="outlined" (click)="activateCallback(n - 1)">
                    Back
                  </button>
                }
                @if (n < steps.length) {
                  <button fxButton (click)="activateCallback(n + 1)">Next</button>
                }
              </div>
            </ng-template>
          </fx-step-panel>
        }
      </fx-step-panels>
    </fx-stepper>
  `,
})
export class StepperManyExample {
  protected readonly many = signal<number | undefined>(1);
  protected readonly steps = [1, 2, 3, 4, 5, 6, 7, 8];
}
