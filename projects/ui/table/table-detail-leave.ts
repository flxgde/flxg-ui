import { AnimationCallbackEvent } from '@angular/core';
import { fxLeave } from '@flxgde/ui/private';

/**
 * `(animate.leave)` handler of an expansion detail row: drops the `id` right away (re-expanding during the leave
 * must not create a duplicate) and plays the `data-leaving:` styles of the row before Angular removes it.
 */
export function fxDetailLeave(event: AnimationCallbackEvent): void {
  const row = event.target as HTMLElement;
  row.removeAttribute('id');
  fxLeave([row], () => event.animationComplete(), { inert: false });
}
