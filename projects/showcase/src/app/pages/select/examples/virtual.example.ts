import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxSelect } from '@flxgde/ui/select';

@Component({
  selector: 'sc-select-virtual-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxSelect],
  template: `
    <fx-select [options]="many" virtualScroll filter placeholder="Select an item" [(value)]="big" />
  `,
})
export class SelectVirtualExample {
  protected readonly many = Array.from({ length: 10000 }, (_, i) => `Item ${i + 1}`);
  protected readonly big = signal<string | null>(null);
}
