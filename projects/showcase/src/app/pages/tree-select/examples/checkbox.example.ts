import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxTreeNode } from '@flxgde/ui';
import { FxTreeSelect } from '@flxgde/ui/tree-select';

@Component({
  selector: 'sc-tree-select-checkbox-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxTreeSelect],
  template: `
    <div class="flex flex-wrap items-start gap-4">
      <fx-tree-select
        class="w-full max-w-72"
        aria-label="Regions"
        placeholder="Comma list"
        selectionMode="checkbox"
        [options]="regions"
        [(value)]="commaValue"
      />
      <fx-tree-select
        class="w-full max-w-96"
        aria-label="Regions as chips"
        placeholder="Chips"
        selectionMode="checkbox"
        display="chip"
        [options]="regions"
        [(value)]="chipValue"
      />
    </div>
  `,
})
export class TreeSelectCheckboxExample {
  protected readonly commaValue = signal<FxTreeNode[]>([]);
  protected readonly chipValue = signal<FxTreeNode[]>([]);

  protected readonly regions: FxTreeNode[] = [
    {
      key: 'europe',
      label: 'Europe',
      expanded: true,
      children: [
        { key: 'de', label: 'Germany' },
        { key: 'fr', label: 'France' },
        { key: 'it', label: 'Italy' },
      ],
    },
    {
      key: 'asia',
      label: 'Asia',
      children: [
        { key: 'jp', label: 'Japan' },
        { key: 'kr', label: 'South Korea' },
      ],
    },
  ];
}
