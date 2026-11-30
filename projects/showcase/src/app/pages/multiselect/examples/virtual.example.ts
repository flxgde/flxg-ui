import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxMultiSelect } from '@flxgde/ui/multiselect';

@Component({
  selector: 'sc-multiselect-virtual-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxMultiSelect],
  template: `
    <fx-multiselect
      [options]="items"
      virtualScroll
      filter
      placeholder="Select items"
      [(value)]="bigSelection"
    />
    <span class="text-sm text-fx-fg-muted">{{ bigSelection().length }} selected</span>
  `,
})
export class MultiselectVirtualExample {
  protected readonly items = Array.from({ length: 10000 }, (_, i) => `Item ${i + 1}`);
  protected readonly bigSelection = signal<string[]>([]);
}
