import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FxMultiSelect } from '@flxgde/ui/multiselect';

@Component({
  selector: 'sc-multiselect-required-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, FxMultiSelect],
  template: `
    <fx-multiselect [options]="cities" ngModel required placeholder="Select cities" />
    <span class="text-sm text-fx-fg-muted">
      Leave the field empty and move on to see the error state.
    </span>
  `,
})
export class MultiselectRequiredExample {
  protected readonly cities = ['Berlin', 'Vienna', 'Zurich', 'Prague', 'Paris', 'Rome'];
}
