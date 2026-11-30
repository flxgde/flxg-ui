import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxSelect } from '@flxgde/ui/select';

@Component({
  selector: 'sc-select-basic-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxSelect],
  template: `
    <fx-select [options]="fruits" placeholder="Select a fruit" [(value)]="fruit" />
    <span class="text-sm text-fx-fg-muted">Value: {{ fruit() ?? 'none' }}</span>
  `,
})
export class SelectBasicExample {
  protected readonly fruits = ['Apple', 'Banana', 'Cherry', 'Mango', 'Orange'];
  protected readonly fruit = signal<string | null>(null);
}
