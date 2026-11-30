import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxTreeNode } from '@flxgde/ui';
import { FxTreeTable, FxTreeTableColumn, FxTreeTableNodeEvent } from '@flxgde/ui/tree-table';

@Component({
  selector: 'sc-tree-table-loading-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxTreeTable],
  template: `
    <fx-tree-table
      [value]="nodes()"
      [columns]="columns"
      [(expandedKeys)]="expandedKeys"
      aria-label="Lazy folders"
      (nodeExpand)="load($event)"
    />
  `,
})
export class TreeTableLoadingExample {
  protected readonly expandedKeys = signal<Record<string, boolean>>({});
  protected readonly columns: FxTreeTableColumn[] = [{ field: 'name', header: 'Folder' }];
  protected readonly nodes = signal<FxTreeNode[]>([
    { key: 'a', leaf: false, data: { name: 'Folder A (loads on expand)' } },
    { key: 'b', leaf: false, data: { name: 'Folder B (loads on expand)' } },
  ]);

  /** The app owns the data: mark the node as loading, then replace it with a node that has children. */
  protected load({ node }: FxTreeTableNodeEvent): void {
    if (node.children) return;
    this.replace(node.key!, { ...node, loading: true });
    setTimeout(() => {
      const children = [1, 2].map((i) => ({ key: `${node.key}${i}`, data: { name: `Item ${i}` } }));
      this.replace(node.key!, { ...node, loading: false, children });
    }, 800);
  }

  private replace(key: string, next: FxTreeNode): void {
    this.nodes.update((nodes) => nodes.map((n) => (n.key === key ? next : n)));
  }
}
