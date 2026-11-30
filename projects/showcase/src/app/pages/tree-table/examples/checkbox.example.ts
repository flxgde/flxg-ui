import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { FxTreeNode } from '@flxgde/ui';
import { FxTreeTable, FxTreeTableColumn } from '@flxgde/ui/tree-table';

@Component({
  selector: 'sc-tree-table-checkbox-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxTreeTable],
  template: `
    <fx-tree-table
      [value]="teams"
      [columns]="columns"
      [(expandedKeys)]="expandedKeys"
      [(selection)]="selection"
      selectionMode="checkbox"
      aria-label="Teams"
    />
    <p class="mt-3 text-sm text-fx-fg-muted">Selected: {{ selectedNames() || 'none' }}</p>
  `,
})
export class TreeTableCheckboxExample {
  protected readonly expandedKeys = signal<Record<string, boolean>>({ eng: true });
  protected readonly selection = signal<FxTreeNode | FxTreeNode[] | null>(null);
  protected readonly selectedNames = computed(() => {
    const list = this.selection();
    return Array.isArray(list) ? list.map((n) => n.data.name).join(', ') : '';
  });
  protected readonly columns: FxTreeTableColumn[] = [
    { field: 'name', header: 'Name' },
    { field: 'role', header: 'Role', width: '12rem' },
  ];
  protected readonly teams: FxTreeNode[] = [
    {
      key: 'eng',
      data: { name: 'Engineering', role: 'Department' },
      children: [
        { key: 'ada', data: { name: 'Ada', role: 'Lead' } },
        { key: 'linus', data: { name: 'Linus', role: 'Developer' } },
        { key: 'grace', data: { name: 'Grace', role: 'Developer' } },
      ],
    },
    {
      key: 'ops',
      data: { name: 'Operations', role: 'Department' },
      children: [
        { key: 'ken', data: { name: 'Ken', role: 'SRE' } },
        { key: 'dennis', selectable: false, data: { name: 'Dennis (locked)', role: 'SRE' } },
      ],
    },
  ];
}
