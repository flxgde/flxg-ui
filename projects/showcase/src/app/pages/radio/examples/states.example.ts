import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxRadio, FxRadioGroup } from '@flxgde/ui/radio';

@Component({
  selector: 'sc-radio-states-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxRadioGroup, FxRadio],
  template: `
    <fx-radio-group disabled [value]="'a'">
      <fx-radio value="a">A</fx-radio>
      <fx-radio value="b">B</fx-radio>
    </fx-radio-group>
    <fx-radio-group invalid [touched]="true">
      <fx-radio value="a">A</fx-radio>
      <fx-radio value="b">B</fx-radio>
    </fx-radio-group>
  `,
})
export class RadioStatesExample {}
