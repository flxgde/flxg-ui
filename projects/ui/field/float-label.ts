import { ChangeDetectionStrategy, Component, computed, contentChild, input } from '@angular/core';
import { FX_FIELD_CONTROL } from '@flxg/ui/private';
import { FLOAT_LABEL_VARIANTS, FxFloatLabelVariant } from './field.styles';

/**
 * Label that sits in the field and floats away once the field is focused or filled. Works with
 * `fxInput` (inputs, selects, textareas) and every @flxg/ui form control (they provide `FX_FIELD_CONTROL`).
 * The label turns red for invalid fields.
 *
 * ```html
 * <fx-float-label variant="on">
 *   <input fxInput id="name" [(ngModel)]="name" />
 *   <label for="name">Name</label>
 * </fx-float-label>
 * ```
 */
@Component({
  selector: 'fx-float-label',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'classes()',
    '[attr.data-active]': 'active() ? "" : null',
  },
  template: `<ng-content />`,
})
export class FxFloatLabel {
  /** `over`: above the field · `in`: small inside the field · `on`: on the border. */
  readonly variant = input<FxFloatLabelVariant>('over');

  private readonly field = contentChild(FX_FIELD_CONTROL, { descendants: true });
  protected readonly active = computed(() => {
    const field = this.field();
    return !!field && (field.filled() || field.focused());
  });
  protected readonly classes = computed(
    () => `relative block ${FLOAT_LABEL_VARIANTS[this.variant()]}`,
  );
}
