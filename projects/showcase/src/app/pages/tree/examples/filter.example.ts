import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxTreeNode } from '@flxgde/ui';
import { FxTree } from '@flxgde/ui/tree';

@Component({
  selector: 'sc-tree-filter-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxTree],
  template: `
    <fx-tree
      class="max-w-sm"
      aria-label="Countries"
      filter
      filterPlaceholder="Search countries"
      selectionMode="multiple"
      [value]="countries"
      [(selection)]="selection"
    />
  `,
})
export class TreeFilterExample {
  protected readonly selection = signal<FxTreeNode[]>([]);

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
