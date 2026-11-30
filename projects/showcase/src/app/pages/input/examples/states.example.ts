import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { FxInput } from '@flxgde/ui/input';

@Component({
  selector: 'sc-input-states-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxInput, ReactiveFormsModule],
  template: `
    <input fxInput placeholder="Disabled" disabled />
    <input fxInput value="Readonly" readonly />
    <input fxInput placeholder="Invalid" invalid touched />
    <!-- an invalid + touched ngModel / reactive / Signal Forms control sets the error state automatically -->
    <input fxInput placeholder="Required (focus & leave)" [formControl]="required" />
  `,
})
export class InputStatesExample {
  protected readonly required = new FormControl('', Validators.required);
}
