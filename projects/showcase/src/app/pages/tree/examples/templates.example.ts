import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxTreeNode } from '@flxgde/ui';
import { FxButton } from '@flxgde/ui/button';
import { FX_TREE } from '@flxgde/ui/tree';

@Component({
  selector: 'sc-tree-templates-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FX_TREE, FxButton],
  template: `
    <div class="flex max-w-sm flex-col gap-3">
      <div class="flex gap-2">
        <button fxButton size="sm" variant="outlined" (click)="expandAll()">Expand all</button>
        <button fxButton size="sm" variant="outlined" (click)="expanded.set({})">
          Collapse all
        </button>
      </div>
      <fx-tree aria-label="Files" [value]="files" [(expandedKeys)]="expanded">
        <ng-template fxTreeNode type="folder" let-node let-open="expanded">
          <span class="font-semibold">{{ node.label }}</span>
          <span class="text-xs text-fx-fg-subtle">{{ open ? 'open' : node.children?.length }}</span>
        </ng-template>
        <ng-template fxTreeNode let-node>
          <span class="text-fx-fg-muted">{{ node.label }}</span>
        </ng-template>
      </fx-tree>
    </div>
  `,
})
export class TreeTemplatesExample {
  protected readonly expanded = signal<Record<string, boolean>>({});

  protected readonly files: FxTreeNode[] = [
    {
      key: 'src',
      label: 'src',
      type: 'folder',
      children: [
        { key: 'lib', label: 'lib', type: 'folder', children: [{ key: 'a', label: 'tree.ts' }] },
        { key: 'main', label: 'main.ts' },
      ],
    },
    { key: 'docs', label: 'docs', type: 'folder', children: [{ key: 'r', label: 'README.md' }] },
    { key: 'pkg', label: 'package.json' },
  ];

  protected expandAll(): void {
    this.expanded.set({ src: true, lib: true, docs: true });
  }
}
