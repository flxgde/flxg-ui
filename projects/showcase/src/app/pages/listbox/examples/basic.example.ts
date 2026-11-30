import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxListbox } from '@flxgde/ui/listbox';

@Component({
  selector: 'sc-listbox-basic-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxListbox],
  template: `
    <fx-listbox class="w-64" [options]="fruits" [(value)]="fruit" aria-label="Fruit" />
    <span class="text-sm text-fx-fg-muted">Value: {{ fruit() ?? 'none' }}</span>
  `,
})
export class ListboxBasicExample {
  protected readonly fruits = ['Apple', 'Banana', 'Cherry', 'Mango', 'Orange'];
  protected readonly fruit = signal<string | null>('Banana');
}
