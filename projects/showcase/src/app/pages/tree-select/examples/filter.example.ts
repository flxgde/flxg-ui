import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxTreeNode } from '@flxgde/ui';
import { FxTreeSelect } from '@flxgde/ui/tree-select';

@Component({
  selector: 'sc-tree-select-filter-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxTreeSelect],
  template: `
    <fx-tree-select
      class="w-full max-w-80"
      aria-label="Countries"
      placeholder="Select countries"
      filter
      filterPlaceholder="Search countries"
      selectionMode="multiple"
      display="chip"
      [options]="countries"
      [(value)]="selection"
      [(expandedKeys)]="open"
    />
  `,
})
export class TreeSelectFilterExample {
  protected readonly selection = signal<FxTreeNode[]>([]);
  protected readonly open = signal<Record<string, boolean>>({ europe: true });

  protected readonly countries: FxTreeNode[] = [
    {
      key: 'europe',
      label: 'Europe',
      children: [
        { key: 'de', label: 'Germany' },
        { key: 'fr', label: 'France' },
        { key: 'it', label: 'Italy' },
      ],
    },
    {
      key: 'america',
      label: 'America',
      children: [
        { key: 'us', label: 'United States' },
        { key: 'br', label: 'Brazil' },
      ],
    },
    { key: 'asia', label: 'Asia', children: [{ key: 'jp', label: 'Japan' }] },
  ];
}
