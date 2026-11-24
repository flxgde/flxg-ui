import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { FxInputIconPosition, INPUT_ICON } from './field.styles';

/**
 * Icon inside an `fx-icon-field`, shown at the start or the end of the input. Project an icon
 * font element or an inline SVG. Purely decorative (`aria-hidden`).
 */
@Component({
  selector: 'fx-input-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'aria-hidden': 'true',
    '[attr.data-position]': 'position()',
    '[class]': 'classes()',
  },
  template: `<ng-content />`,
})
export class FxInputIcon {
  readonly position = input<FxInputIconPosition>('start');

  protected readonly classes = computed(() => INPUT_ICON[this.position()]);
}
