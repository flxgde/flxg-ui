import { ChangeDetectionStrategy, Component } from '@angular/core';
import { INPUT_GROUP } from './field.styles';

/**
 * Joins inputs, buttons and `fx-input-group-addon` cells into one control: shared borders,
 * only the outer corners are rounded.
 *
 * ```html
 * <fx-input-group>
 *   <fx-input-group-addon>https://</fx-input-group-addon>
 *   <input fxInput placeholder="example.com" />
 *   <button fxButton>Go</button>
 * </fx-input-group>
 * ```
 */
@Component({
  selector: 'fx-input-group',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'group', class: INPUT_GROUP },
  template: `<ng-content />`,
})
export class FxInputGroup {}
