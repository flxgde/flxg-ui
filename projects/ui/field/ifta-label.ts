import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IFTA_LABEL } from './field.styles';

/**
 * Label that always sits in the top left corner inside the field, the value below it. Pure CSS.
 *
 * ```html
 * <fx-ifta-label>
 *   <input fxInput id="email" />
 *   <label for="email">Email</label>
 * </fx-ifta-label>
 * ```
 */
@Component({
  selector: 'fx-ifta-label',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: IFTA_LABEL },
  template: `<ng-content />`,
})
export class FxIftaLabel {}
