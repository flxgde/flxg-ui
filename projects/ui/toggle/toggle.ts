import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { FxFormControl, injectId, provideFxValueAccessor } from '@flxg/ui/private';

/**
 * On/off switch (`role="switch"`). Projected content becomes the label.
 *
 * ```html
 * <fx-toggle [(value)]="darkMode">Dark Mode</fx-toggle>
 * ```
 *
 * CSS variables: `--fx-toggle-width`, `--fx-toggle-height`, `--fx-toggle-knob`.
 */
@Component({
  selector: 'fx-toggle',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideFxValueAccessor(() => FxToggle)],
  host: {
    class: 'inline-flex align-middle text-sm text-fx-fg',
  },
  templateUrl: './toggle.html',
})
export class FxToggle extends FxFormControl<boolean> {
  readonly value = model(false);
  readonly inputId = input(injectId('toggle'));
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });

  protected override coerceValue(value: unknown): boolean {
    return !!value;
  }
}
