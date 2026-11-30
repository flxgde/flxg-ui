import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxListbox } from '@flxgde/ui/listbox';

@Component({
  selector: 'sc-listbox-virtual-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxListbox],
  template: `
    <fx-listbox
      class="w-64"
      [options]="many"
      virtualScroll
      [virtualScrollItemSize]="36"
      [(value)]="manyValue"
      aria-label="Many items"
    />
    <span class="text-sm text-fx-fg-muted">Value: {{ manyValue() ?? 'none' }}</span>
  `,
})
export class ListboxVirtualExample {
  protected readonly many = Array.from({ length: 10000 }, (_, i) => `Item ${i + 1}`);
  protected readonly manyValue = signal<string | null>(null);
}
