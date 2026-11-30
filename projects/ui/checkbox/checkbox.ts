import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { FxFormControl, injectId, provideFxValueAccessor } from '@flxg/ui/private';

/**
 * Boolean checkbox built on a native `<input type="checkbox">` (keyboard + a11y for free).
 * Projected content becomes the label.
 *
 * ```html
 * <fx-checkbox [(value)]="accepted">Accept terms</fx-checkbox>
 * <fx-checkbox formControlName="newsletter">Newsletter</fx-checkbox>
 * ```
 *
 * CSS variables: `--fx-checkbox-size`, `--fx-checkbox-radius`.
 */
@Component({
  selector: 'fx-checkbox',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideFxValueAccessor(() => FxCheckbox)],
  host: {
    class: 'inline-flex align-middle text-sm text-fx-fg',
  },
  templateUrl: './checkbox.html',
})
export class FxCheckbox extends FxFormControl<boolean> {
  readonly value = model(false);
  /** Mixed state; cleared as soon as the user toggles the checkbox. */
  readonly indeterminate = model(false);
  readonly name = input<string>();
  readonly inputId = input(injectId('checkbox'));
  /** Tab index of the native input; `-1` takes the checkbox out of the tab order (rows that are focusable themselves). */
  readonly tabIndex = input<number>(undefined, { alias: 'tabindex' });
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });

  protected handleChange(checked: boolean): void {
    this.indeterminate.set(false);
    this.updateValue(checked);
  }

  protected override coerceValue(value: unknown): boolean {
    return !!value;
  }
}
