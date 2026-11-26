import { NgModule } from '@angular/core';
import { FxStepper } from './stepper';
import { FxStepList } from './step-list';
import { FxStep } from './step';
import { FxStepPanels } from './step-panels';
import { FxStepPanel } from './step-panel';
import { FxStepContent } from './step-content';

/**
 * All template-facing stepper declarables as one standalone import.
 *
 * @example
 * ```ts
 * @Component({ imports: [FX_STEPPER] })
 * ```
 */
export const FX_STEPPER = [
  FxStepper,
  FxStepList,
  FxStep,
  FxStepPanels,
  FxStepPanel,
  FxStepContent,
] as const;

/** NgModule form of `FX_STEPPER` for NgModule-based apps (PrimeNG migration: `StepperModule` becomes `FxStepperModule`). */
@NgModule({ imports: [...FX_STEPPER], exports: [...FX_STEPPER] })
export class FxStepperModule {}
