import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxTreeNode } from '@flxgde/ui';
import { FxTree, FxTreeNodeEvent } from '@flxgde/ui/tree';
import { FxButton } from '@flxgde/ui/button';

/** Distinct demo labels per level; the first child of each top-level folder can be expanded once more. */
const LAZY_CHILDREN: Record<string, string[]> = {
  a: ['2024', '2025', 'Notes.txt'],
  b: ['Daily', 'Weekly', 'Manifest.json'],
};

@Component({
  selector: 'sc-tree-lazy-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxTree, FxButton],
  template: `
    <div class="flex max-w-sm flex-col gap-2">
      <fx-tree aria-label="Lazy folders" [value]="nodes()" (nodeExpand)="load($event)" />
      <div>
        <button fxButton variant="outlined" size="sm" (click)="reset()">Reset</button>
      </div>
    </div>
  `,
})
export class TreeLazyExample {
  protected readonly nodes = signal<FxTreeNode[]>(this.initial());

  /** Nodes with `leaf: false` show a chevron before their children exist. */
  protected load({ node }: FxTreeNodeEvent): void {
    if (node.children?.length) return;
    this.patch(node.key!, { loading: true });
    setTimeout(() => {
      const names = LAZY_CHILDREN[node.key!] ?? ['Q1', 'Q2', 'Q3', 'Q4'];
      const children = names.map((name, i) => ({
        key: `${node.key}/${name}`,
        label: name,
        leaf: i !== 0 || node.key!.includes('/'),
      }));
      this.patch(node.key!, { loading: false, children });
    }, 700);
  }

  protected reset(): void {
    this.nodes.set(this.initial());
  }

  private patch(key: string, change: Partial<FxTreeNode>): void {
    const apply = (list: FxTreeNode[]): FxTreeNode[] =>
      list.map((n) =>
        n.key === key ? { ...n, ...change } : { ...n, children: n.children && apply(n.children) },
      );
    this.nodes.update(apply);
  }

  private initial(): FxTreeNode[] {
    return [
      { key: 'a', label: 'Archive', leaf: false },
      { key: 'b', label: 'Backups', leaf: false },
    ];
  }
}
