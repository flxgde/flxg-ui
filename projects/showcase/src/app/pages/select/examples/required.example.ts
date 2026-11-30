import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { FxSelect } from '@flxgde/ui/select';

@Component({
  selector: 'sc-select-required-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, FxSelect],
  template: `
    <fx-select [options]="fruits" [formControl]="fruit" placeholder="Select a fruit" />
    <span class="text-sm text-fx-fg-muted">
      Leave the field empty and move on to see the error state.
    </span>
  `,
})
export class SelectRequiredExample {
  protected readonly fruits = ['Apple', 'Banana', 'Cherry', 'Mango', 'Orange'];
  protected readonly fruit = new FormControl<string | null>(null, Validators.required);
}
