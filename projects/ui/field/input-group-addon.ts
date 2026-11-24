import { ChangeDetectionStrategy, Component } from '@angular/core';
import { INPUT_GROUP_ADDON } from './field.styles';

/** Text or icon cell inside an `fx-input-group`. */
@Component({
  selector: 'fx-input-group-addon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: INPUT_GROUP_ADDON },
  template: `<ng-content />`,
})
export class FxInputGroupAddon {}
