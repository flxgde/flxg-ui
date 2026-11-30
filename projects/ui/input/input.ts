import {
  Directive,
  ElementRef,
  afterEveryRender,
  booleanAttribute,
  computed,
  forwardRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { FxSize, injectFxConfig } from '@flxg/ui';
import { FX_FIELD_CONTROL, FxField, injectNgControlState } from '@flxg/ui/private';
import { INPUT_BASE, INPUT_SIZES, INPUT_TEXTAREA_SIZES } from './input.styles';

/**
 * Styles native text inputs, textareas and selects. Works with `ngModel`, `formControl`,
 * Signal Forms and plain value bindings – there is no wrapper component.
 *
 * Invalid state: automatically for an invalid + touched `NgControl` (ngModel / reactive forms) and for Signal
 * Forms (`[formField]` binds `invalid` and `touched`), or explicitly via `[invalid]` + `[touched]`.
 *
 * ```html
 * <input fxInput placeholder="Name" formControlName="name" />
 * <textarea fxInput rows="4" fluid></textarea>
 * ```
 *
 * CSS variables: `--fx-input-radius`, `--fx-control-*`.
 */
@Directive({
  selector: 'input[fxInput], textarea[fxInput], select[fxInput]',
  providers: [{ provide: FX_FIELD_CONTROL, useExisting: forwardRef(() => FxInput) }],
  host: {
    '[class]': 'classes()',
    '[attr.aria-invalid]': 'errorState() ? true : null',
    '(input)': 'syncFilled()',
    '(focus)': 'focusedState.set(true)',
    '(blur)': 'focusedState.set(false)',
  },
})
export class FxInput implements FxField {
  private readonly config = injectFxConfig();
  private readonly element = inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement;
  private readonly isTextarea = this.element.tagName === 'TEXTAREA';
  private readonly filledState = signal(false);
  /** @internal Written by the host listeners. */
  protected readonly focusedState = signal(false);

  /** Field contract for wrappers (float label …): the element has a value. */
  readonly filled = this.filledState.asReadonly();
  /** Field contract for wrappers: the element has focus. */
  readonly focused = this.focusedState.asReadonly();

  readonly size = input<FxSize>(undefined, { alias: 'fxSize' });
  /** Error state, shown once `touched` is set too (both are bound automatically by Signal Forms). */
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly touched = input(false, { transform: booleanAttribute });
  /** Full width. */
  readonly fluid = input(false, { transform: booleanAttribute });

  private readonly ngControlInvalid = injectNgControlState().invalid;
  /** Invalid and touched, from the inputs (Signal Forms) or the bound `NgControl` (ngModel, reactive forms). */
  protected readonly errorState = computed(
    () => (this.invalid() && this.touched()) || this.ngControlInvalid(),
  );

  protected readonly classes = computed(() => {
    const size = this.size() ?? this.config.size;
    return [
      INPUT_BASE,
      this.isTextarea ? INPUT_TEXTAREA_SIZES[size] : INPUT_SIZES[size],
      this.fluid() ? 'block w-full' : '',
    ].join(' ');
  });

  constructor() {
    // Values written by ngModel, reactive forms or Signal Forms do not fire `input` events.
    afterEveryRender(() => this.syncFilled());
  }

  protected syncFilled(): void {
    this.filledState.set(this.element.value !== '');
  }
}
