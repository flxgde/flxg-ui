import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  input,
  isDevMode,
  model,
} from '@angular/core';
import { injectId } from '@flxg/ui';
import { stepIdFragment } from './step-ids';
import { FX_STEPPER, FxStepListContext, FxStepValue, FxStepperContext } from './stepper.tokens';

/**
 * Root of a stepper, the `<p-stepper>` replacement. The active step is identified by its `value`; steps and
 * panels are matched by value and can sit in any wrapper element.
 *
 * ```html
 * <fx-stepper [(value)]="step" linear>
 *   <fx-step-list>
 *     <fx-step [value]="1">Account</fx-step>
 *     <fx-step [value]="2">Profile</fx-step>
 *   </fx-step-list>
 *   <fx-step-panels>
 *     <fx-step-panel [value]="1">
 *       <ng-template fxStepContent let-activateCallback="activateCallback">
 *         <button (click)="activateCallback(2)">Next</button>
 *       </ng-template>
 *     </fx-step-panel>
 *     <fx-step-panel [value]="2">…</fx-step-panel>
 *   </fx-step-panels>
 * </fx-stepper>
 * ```
 *
 * `value` is required in practice: without a matching `[(value)]` no panel is shown (nothing is selected
 * automatically). With `linear`, steps after the active one cannot be activated by click or keyboard, only
 * through `activateCallback` or `[(value)]`; going back is always possible. Every step before the active one
 * counts as completed, also when it was jumped over. `activateCallback` ignores disabled steps.
 */
@Component({
  selector: 'fx-stepper',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: FX_STEPPER, useExisting: FxStepper }],
  host: { class: 'block' },
  template: '<ng-content />',
})
export class FxStepper implements FxStepperContext {
  private readonly baseId = injectId('stepper');

  /** Value of the active step, two-way. */
  readonly value = model<FxStepValue | undefined>(undefined);
  /** Steps after the active one cannot be activated by click or keyboard. */
  readonly linear = input(false, { transform: booleanAttribute });

  private list?: FxStepListContext;

  select(value: FxStepValue): void {
    this.value.set(value);
  }

  activate(value: FxStepValue): void {
    if (this.list?.isStepDisabled(value)) {
      if (isDevMode())
        console.warn(`fx-stepper: step "${value}" is disabled, activateCallback ignored.`);
      return;
    }
    this.select(value);
  }

  registerList(list: FxStepListContext): void {
    this.list = list;
  }

  /** Moves the focus to the header of the active step. */
  focusActiveStep(): void {
    const value = this.value();
    if (value !== undefined) this.list?.focusStep(value);
  }

  stepId(value: FxStepValue): string {
    return `${this.baseId}-step-${stepIdFragment(value)}`;
  }

  panelId(value: FxStepValue): string {
    return `${this.baseId}-panel-${stepIdFragment(value)}`;
  }
}
