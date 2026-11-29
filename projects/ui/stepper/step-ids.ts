import { fxIdFragment } from '@flxg/ui';
import { FxStepValue } from './stepper.tokens';

/** Id fragment of a step value (see `fxIdFragment`). */
export function stepIdFragment(value: FxStepValue): string {
  return fxIdFragment(value);
}
