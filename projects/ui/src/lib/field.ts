import { InjectionToken, Signal } from '@angular/core';

/**
 * What wrapper components (float label, icon field, …) need to know about the field inside them.
 * Error and disabled styling stay CSS based (`aria-invalid`, `:disabled`); `fxInput` and `FxFormControl` set
 * `aria-invalid` from the bound form control, a plain native input does not.
 *
 * Provided by `FxFormControl` subclasses (via `provideFxValueAccessor`) and by `fxInput`.
 * Implemented by custom controls that extend `FxFormControl`; `fx-field` and the float label read it.
 */
export interface FxField {
  /** The field holds a value (non-empty string, non-empty array, any other non-null value). */
  readonly filled: Signal<boolean>;
  /** Focus is inside the field. */
  readonly focused: Signal<boolean>;
}

export const FX_FIELD_CONTROL = new InjectionToken<FxField>('FX_FIELD_CONTROL');

/** `null`, `undefined`, `''` and `[]` count as empty. */
export function isEmptyValue(value: unknown): boolean {
  return (
    value === null || value === undefined || value === '' || (Array.isArray(value) && !value.length)
  );
}
