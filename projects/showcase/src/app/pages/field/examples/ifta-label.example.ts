import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FxIftaLabel } from '@flxgde/ui/field';
import { FxInput } from '@flxgde/ui/input';

@Component({
  selector: 'sc-field-ifta-label-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, FxIftaLabel, FxInput],
  template: `
    <fx-ifta-label>
      <input fxInput id="city" [ngModel]="city()" (ngModelChange)="city.set($event)" />
      <label for="city">City</label>
    </fx-ifta-label>
  `,
})
export class FieldIftaLabelExample {
  protected readonly city = signal('');
}
