import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FxFloatLabel, FxIftaLabel } from '@flxgde/ui/field';
import { FxInput } from '@flxgde/ui/input';

@Component({
  selector: 'sc-field-required-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, FxFloatLabel, FxIftaLabel, FxInput],
  template: `
    <div class="flex flex-wrap gap-8 pt-6">
      <fx-float-label>
        <input fxInput id="required-float" ngModel required />
        <label for="required-float">Name (float)</label>
      </fx-float-label>
      <fx-ifta-label>
        <input fxInput id="required-ifta" ngModel required />
        <label for="required-ifta">Name (ifta)</label>
      </fx-ifta-label>
    </div>
    <span class="text-sm text-fx-fg-muted">
      Leave the field empty and move on to see the error state.
    </span>
  `,
})
export class FieldRequiredExample {}
