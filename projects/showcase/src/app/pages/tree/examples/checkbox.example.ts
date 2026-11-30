import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { FxTreeNode } from '@flxgde/ui';
import { FxTree, FxTreeSelection } from '@flxgde/ui/tree';

@Component({
  selector: 'sc-tree-checkbox-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxTree],
  template: `
    <div class="flex max-w-sm flex-col gap-2">
      <fx-tree
        aria-label="Permissions"
        selectionMode="checkbox"
        [value]="permissions"
        [(selection)]="selection"
        [(expandedKeys)]="expanded"
      />
      <p class="m-0 text-sm text-fx-fg-muted">Stored selection: {{ labels() }}</p>
    </div>
  `,
})
export class TreeCheckboxExample {
  protected readonly selection = signal<FxTreeSelection>([]);
  protected readonly expanded = signal<Record<string, boolean>>({ users: true });
  protected readonly labels = computed(
    () => (this.selection() as FxTreeNode[]).map((n) => n.label).join(', ') || 'none',
  );

  protected readonly permissions: FxTreeNode[] = [
    {
      key: 'users',
      label: 'Users',
      children: [
        { key: 'users-read', label: 'Read' },
        { key: 'users-write', label: 'Write' },
        { key: 'users-delete', label: 'Delete', selectable: false },
      ],
    },
    {
      key: 'billing',
      label: 'Billing',
      children: [
        { key: 'billing-read', label: 'Read' },
        { key: 'billing-export', label: 'Export' },
      ],
    },
  ];
}
