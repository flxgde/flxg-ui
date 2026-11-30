import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxButton } from '@flxgde/ui/button';
import { FxInputGroup, FxInputGroupAddon } from '@flxgde/ui/field';
import { FxInput } from '@flxgde/ui/input';

@Component({
  selector: 'sc-field-group-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxInputGroup, FxInputGroupAddon, FxInput, FxButton],
  template: `
    <fx-input-group class="min-w-0">
      <fx-input-group-addon>https://</fx-input-group-addon>
      <input fxInput placeholder="example.com" />
      <button fxButton>Go</button>
    </fx-input-group>
    <fx-input-group class="min-w-0">
      <input fxInput placeholder="Price" />
      <fx-input-group-addon>€</fx-input-group-addon>
    </fx-input-group>
  `,
})
export class FieldGroupExample {}
