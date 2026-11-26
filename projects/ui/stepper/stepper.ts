import { ChangeDetectionStrategy, Component, booleanAttribute, input, model } from '@angular/core';
import { injectId } from '@flxg/ui';
import { stepIdFragment } from './step-ids';
import { FX_STEPPER, FxStepValue, FxStepperContext } from './stepper.tokens';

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
 * through `activateCallback` or `[(value)]`; going back is always possible.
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

  select(value: FxStepValue): void {
    this.value.set(value);
  }

  stepId(value: FxStepValue): string {
    return `${this.baseId}-step-${stepIdFragment(value)}`;
  }

  panelId(value: FxStepValue): string {
    return `${this.baseId}-panel-${stepIdFragment(value)}`;
  }
}
