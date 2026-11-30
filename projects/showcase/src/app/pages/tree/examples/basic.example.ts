import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { FxTreeNode } from '@flxgde/ui';
import { FxTree, FxTreeSelection } from '@flxgde/ui/tree';

@Component({
  selector: 'sc-tree-basic-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxTree],
  template: `
    <div class="flex max-w-sm flex-col gap-2">
      <fx-tree
        aria-label="Project files"
        selectionMode="single"
        [value]="files"
        [(selection)]="selection"
      />
      <p class="m-0 text-sm text-fx-fg-muted">Selected: {{ label() }}</p>
    </div>
  `,
})
export class TreeBasicExample {
  protected readonly selection = signal<FxTreeSelection>(null);
  protected readonly label = computed(
    () => (this.selection() as FxTreeNode | null)?.label ?? 'none',
  );

  protected readonly files: FxTreeNode[] = [
    {
      key: 'src',
      label: 'src',
      expanded: true,
      children: [
        { key: 'app', label: 'app.ts' },
        { key: 'main', label: 'main.ts' },
        { key: 'styles', label: 'styles.css' },
      ],
    },
    { key: 'package', label: 'package.json' },
    { key: 'readme', label: 'README.md' },
  ];
}
