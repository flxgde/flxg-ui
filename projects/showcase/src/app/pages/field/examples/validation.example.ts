import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { FxFloatLabel } from '@flxgde/ui/field';
import { FxInput } from '@flxgde/ui/input';

@Component({
  selector: 'sc-field-validation-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormField, FxFloatLabel, FxInput],
  template: `
    <div class="pt-2">
      <fx-float-label variant="on">
        <input fxInput id="email" [formField]="f.email" />
        <label for="email">Email</label>
      </fx-float-label>
    </div>
  `,
})
export class FieldValidationExample {
  protected readonly model = signal({ email: '' });
  protected readonly f = form(this.model, (p) => {
    required(p.email);
  });
}
