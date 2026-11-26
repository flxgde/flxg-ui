import { InjectionToken, ModelSignal, Signal } from '@angular/core';

/** Value that identifies a step and its panel. */
export type FxStepValue = string | number;

/** What `fx-step`, `fx-step-list` and `fx-step-panel` need from their `fx-stepper` root. */
export interface FxStepperContext {
  readonly value: ModelSignal<FxStepValue | undefined>;
  readonly linear: Signal<boolean>;
  select(value: FxStepValue): void;
  /** `select` for `activateCallback`: ignores disabled steps (dev-mode warning), bypasses `linear`. */
  activate(value: FxStepValue): void;
  /** The step list registers itself so the root can ask about steps and move the focus. */
  registerList(list: FxStepListContext): void;
  /** Moves the focus to the header of the active step. */
  focusActiveStep(): void;
  stepId(value: FxStepValue): string;
  panelId(value: FxStepValue): string;
}

export const FX_STEPPER = new InjectionToken<FxStepperContext>('FX_STEPPER');

/** What `fx-step` needs from its `fx-step-list`: its position, the roving tab stop and the linear check. */
export interface FxStepListContext {
  readonly stop: Signal<FxStepValue | undefined>;
  readonly count: Signal<number>;
  indexOf(step: object): number;
  /** `true` when `linear` forbids activating the step at `index` (it lies after the active step). */
  isBlocked(index: number): boolean;
  isCompleted(index: number): boolean;
  /** Whether the step with this value is explicitly disabled (`linear` is not considered). */
  isStepDisabled(value: FxStepValue): boolean;
  /** Focuses the header of the step with this value. */
  focusStep(value: FxStepValue): void;
}

export const FX_STEP_LIST = new InjectionToken<FxStepListContext>('FX_STEP_LIST');

/** Marks the nearest `fx-step-panel`, so `fxStepContent` can tell which panel it belongs to (nesting). */
export const FX_STEP_PANEL = new InjectionToken<object>('FX_STEP_PANEL');

/** Context of `<ng-template fxStepContent>`, the same names PrimeNG's `#content` template has. */
export interface FxStepContentContext {
  /** Activates the step with the given value (also in `linear` mode). */
  activateCallback: (value: FxStepValue) => void;
  /** Value of the panel. */
  value: FxStepValue;
  /** Whether the panel is the active one. */
  active: boolean;
}
