import {
  DestroyRef,
  Injector,
  Signal,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AbstractControl, NgControl, Validators } from '@angular/forms';

/** State of the `NgControl` bound to a form control host, see `injectNgControlState`. */
export interface FxNgControlState {
  /** The bound control is invalid *and* touched. */
  readonly invalid: Signal<boolean>;
  /** The bound control has `Validators.required` (reactive forms, `ngModel` with `required`). */
  readonly required: Signal<boolean>;
}

/**
 * State of the `NgControl` bound to the host (ngModel, formControl, formControlName, or the interop control of a
 * Signal Forms `[formField]`); `false` without a bound control.
 *
 * `NgControl` is looked up lazily after the first render: it injects `NG_VALUE_ACCESSOR`, which is the component
 * being constructed, so injecting it in the constructor would be a cycle. Classic controls are not signal based and
 * are followed through `control.events`; the Signal Forms interop control reads signals, so the `computed` tracks it.
 * Limitation: the control is read once after the first render. Swapping the bound control at runtime
 * (`[formControl]="a"` to `"b"`, a changed `formControlName`) is not followed. Call in an injection context.
 */
export function injectNgControlState(): FxNgControlState {
  const injector = inject(Injector);
  const destroyRef = inject(DestroyRef);
  const ngControl = signal<NgControl | null>(null);
  const version = signal(0);

  afterNextRender(() => {
    const found = injector.get(NgControl, null, { self: true, optional: true });
    ngControl.set(found);
    const events = (found?.control as Partial<AbstractControl> | null)?.events;
    events?.pipe(takeUntilDestroyed(destroyRef)).subscribe(() => version.update((v) => v + 1));
  });

  return {
    invalid: computed(() => {
      version();
      const control = ngControl()?.control;
      return !!control && !!control.invalid && !!control.touched;
    }),
    // `hasValidator` compares function identity: `Validators.required` is found, the template-driven `required`
    // attribute (its own validator function) is not – components read their `required` input for that. It is
    // re-read on control events, so `setValidators()` shows after `updateValueAndValidity()`.
    required: computed(() => {
      version();
      return !!ngControl()?.control?.hasValidator?.(Validators.required);
    }),
  };
}
