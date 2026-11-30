import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { FxFormControl, injectId, provideFxValueAccessor } from '@flxg/ui/private';

/**
 * Group of radio buttons; holds the value and the form binding. Uses native radios with a
 * shared `name`, so arrow-key navigation works out of the box.
 *
 * ```html
 * <fx-radio-group [(value)]="plan" aria-label="Plan">
 *   <fx-radio value="free">Free</fx-radio>
 *   <fx-radio value="pro">Pro</fx-radio>
 * </fx-radio-group>
 * ```
 */
@Component({
  selector: 'fx-radio-group',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideFxValueAccessor(() => FxRadioGroup)],
  host: {
    role: 'radiogroup',
    class: 'flex gap-x-5 gap-y-2',
    '[class.flex-col]': 'orientation() === "vertical"',
    '[class.flex-wrap]': 'orientation() === "horizontal"',
    '[attr.aria-invalid]': 'errorState() || null',
    '[attr.aria-required]': 'required() || null',
    '[attr.aria-disabled]': 'isDisabled() || null',
  },
  template: `<ng-content />`,
})
export class FxRadioGroup<T = unknown> extends FxFormControl<T | null> {
  readonly value = model<T | null>(null);
  readonly name = input(injectId('radio-group'));
  readonly orientation = input<'horizontal' | 'vertical'>('horizontal');
  /** Equality used to find the checked radio, e.g. for object values. */
  readonly compareWith = input<(a: T | null, b: T | null) => boolean>(Object.is);

  /** @internal */
  select(value: T): void {
    this.updateValue(value);
  }

  /** @internal */
  isSelected(value: T): boolean {
    return this.compareWith()(this.value(), value);
  }
}
