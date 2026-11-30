import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxTreeNode } from '@flxgde/ui';
import { FxTreeNodeTemplate } from '@flxgde/ui/tree';
import { FxTreeSelect } from '@flxgde/ui/tree-select';

@Component({
  selector: 'sc-tree-select-templates-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxTreeSelect, FxTreeNodeTemplate],
  template: `
    <fx-tree-select
      class="w-72"
      aria-label="File"
      placeholder="Pick a file"
      [options]="files"
      [(value)]="file"
    >
      <ng-template fxTreeNode type="folder" let-node>
        <span class="font-medium">{{ node.label }}</span>
      </ng-template>
      <ng-template fxTreeNode let-node>
        <span class="text-fx-fg-muted">{{ node.label }}</span>
      </ng-template>
    </fx-tree-select>
  `,
})
export class TreeSelectTemplatesExample {
  protected readonly file = signal<FxTreeNode | null>(null);

  protected readonly files: FxTreeNode[] = [
    {
      key: 'src',
      label: 'src',
      type: 'folder',
      expanded: true,
      children: [
        { key: 'main', label: 'main.ts' },
        { key: 'app', label: 'app.ts' },
      ],
    },
    { key: 'readme', label: 'README.md' },
  ];
}
