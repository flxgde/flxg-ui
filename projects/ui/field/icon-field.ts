import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  input,
} from '@angular/core';
import { ICON_FIELD } from './field.styles';

/**
 * Wraps an `fxInput` with `fx-input-icon` elements. The input gets room for the icons
 * automatically (start / end, one or both).
 *
 * ```html
 * <fx-icon-field>
 *   <fx-input-icon><i class="pi pi-search"></i></fx-input-icon>
 *   <input fxInput placeholder="Search" />
 * </fx-icon-field>
 * ```
 */
@Component({
  selector: 'fx-icon-field',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'classes()' },
  template: `<ng-content />`,
})
export class FxIconField {
  /** Full width – set it together with `fluid` on the input. */
  readonly fluid = input(false, { transform: booleanAttribute });

  protected readonly classes = computed(
    () => `${ICON_FIELD} ${this.fluid() ? 'block w-full' : 'inline-block'}`,
  );
}
