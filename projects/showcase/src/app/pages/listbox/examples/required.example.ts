import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { FxListbox } from '@flxgde/ui/listbox';

@Component({
  selector: 'sc-listbox-required-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, FxListbox],
  template: `
    <fx-listbox class="w-64" [options]="fruits" [formControl]="fruit" aria-label="Fruit" />
    <span class="text-sm text-fx-fg-muted">
      Leave the field empty and move on to see the error state.
    </span>
  `,
})
export class ListboxRequiredExample {
  protected readonly fruits = ['Apple', 'Banana', 'Cherry', 'Mango', 'Orange'];
  protected readonly fruit = new FormControl<string | null>(null, Validators.required);
}
