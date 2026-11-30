import {
  Directive,
  ElementRef,
  ModelSignal,
  Provider,
  Type,
  booleanAttribute,
  computed,
  forwardRef,
  inject,
  input,
  model,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { FX_FIELD_CONTROL, FxField, isEmptyValue } from './field';
import { injectNgControlState } from './ng-control-state';

/**
 * Base class for every @flxgde/ui form control.
 *
 * - Signal API: `[(value)]`, `[disabled]`, `[invalid]`, `[required]`, `[(touched)]`.
 * - Forms: implements `ControlValueAccessor`; subclasses register it with
 *   `providers: [provideFxValueAccessor(() => MyControl)]`. This serves `ngModel`, reactive forms
 *   *and* Signal Forms: `[formField]` prefers a ControlValueAccessor when one is provided (Angular
 *   21 and 22) and additionally sets the field state on the inputs of the same name
 *   (`disabled`, `invalid`, `required`, `touched`, `name`, …).
 *
 * Subclasses declare `readonly value = model<T>(…)` and call `updateValue()` on user input
 * (never `value.set()` directly, otherwise the form is not notified).
 */
@Directive({
  host: {
    '(focusin)': 'focusedState.set(true)',
    '(focusout)': 'handleFocusOut($event)',
  },
})
export abstract class FxFormControl<T> implements ControlValueAccessor, FxField {
  abstract readonly value: ModelSignal<T>;

  readonly disabled = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  /** Exposed as `aria-required`; validation itself belongs to the form. */
  readonly required = input(false, { transform: booleanAttribute });
  readonly touched = model(false);

  private readonly formDisabled = signal(false);
  private readonly ngControlState = injectNgControlState();
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  /** @internal Written by the host listeners. */
  protected readonly focusedState = signal(false);

  /** Field contract for wrappers (float label …): the value is not empty. */
  readonly filled = computed(() => !isEmptyValue(this.value()));
  /** Field contract for wrappers: focus is somewhere inside the control. */
  readonly focused = this.focusedState.asReadonly();

  /**
   * Error state shown to the user: invalid *and* touched, so untouched required fields are not
   * red on load. Comes from the `invalid` / `touched` inputs (Signal Forms) or from the bound `NgControl`
   * (ngModel, reactive forms). Drives `aria-invalid`, and the error styling.
   */
  readonly errorState = computed(
    () => (this.invalid() && this.touched()) || this.ngControlState.invalid(),
  );

  /** Required through the input, or through `Validators.required` on the bound form control (`aria-required`). */
  readonly isRequired = computed(() => this.required() || this.ngControlState.required());

  /** Disabled through the input or through the bound form control. */
  readonly isDisabled = computed(() => this.disabled() || this.formDisabled());

  private onChange: (value: T) => void = () => {};
  private onTouched: () => void = () => {};

  /** Focus moving between elements inside the control keeps it focused. */
  protected handleFocusOut(event: FocusEvent): void {
    if (!this.hostElement.contains(event.relatedTarget as Node | null)) {
      this.focusedState.set(false);
    }
  }

  /** Set a new value as a result of user interaction. */
  protected updateValue(value: T): void {
    this.value.set(value);
    this.onChange(value);
  }

  /** Call on blur / when the user is done interacting. */
  markTouched(): void {
    if (!this.touched()) {
      this.touched.set(true);
    }
    this.onTouched();
  }

  /** Normalizes values written by forms (e.g. `null` after `reset()`). Override per control. */
  protected coerceValue(value: unknown): T {
    return value as T;
  }

  writeValue(value: unknown): void {
    this.value.set(this.coerceValue(value));
  }

  registerOnChange(fn: (value: T) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }
}

/**
 * Registers a component as `ControlValueAccessor` and as `FX_FIELD_CONTROL`. Use inside the component's
 * `providers`.
 */
export function provideFxValueAccessor(type: () => Type<unknown>): Provider[] {
  return [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(type), multi: true },
    { provide: FX_FIELD_CONTROL, useExisting: forwardRef(type) },
  ];
}
