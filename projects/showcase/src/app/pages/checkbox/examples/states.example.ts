import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxCheckbox } from '@flxgde/ui/checkbox';

@Component({
  selector: 'sc-checkbox-states-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxCheckbox],
  template: `
    <fx-checkbox disabled>Disabled</fx-checkbox>
    <fx-checkbox disabled [value]="true">Disabled checked</fx-checkbox>
    <fx-checkbox invalid [touched]="true">Invalid</fx-checkbox>
    <fx-checkbox aria-label="Without visible label" />
  `,
})
export class CheckboxStatesExample {}
