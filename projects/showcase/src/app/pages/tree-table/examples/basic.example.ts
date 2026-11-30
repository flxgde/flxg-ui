import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxTreeNode } from '@flxgde/ui';
import { FxButton } from '@flxgde/ui/button';
import { FxTreeTable, FxTreeTableColumn } from '@flxgde/ui/tree-table';

@Component({
  selector: 'sc-tree-table-basic-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxTreeTable, FxButton],
  template: `
    <div class="mb-3 flex gap-2">
      <button fxButton size="sm" variant="outlined" (click)="expandAll()">Expand all</button>
      <button fxButton size="sm" variant="outlined" (click)="expandedKeys.set({})">
        Collapse all
      </button>
    </div>
    <fx-tree-table
      [value]="files"
      [columns]="columns"
      [(expandedKeys)]="expandedKeys"
      aria-label="Files"
    />
  `,
})
export class TreeTableBasicExample {
  protected readonly expandedKeys = signal<Record<string, boolean>>({ documents: true });
  protected readonly columns: FxTreeTableColumn[] = [
    { field: 'name', header: 'Name' },
    { field: 'size', header: 'Size', width: '8rem' },
    { field: 'type', header: 'Type', width: '10rem' },
  ];
  protected readonly files: FxTreeNode[] = [
    {
      key: 'documents',
      data: { name: 'Documents', size: '75 MB', type: 'Folder' },
      children: [
        {
          key: 'work',
          data: { name: 'Work', size: '55 MB', type: 'Folder' },
          children: [
            { key: 'expenses', data: { name: 'Expenses.doc', size: '30 MB', type: 'Document' } },
            { key: 'resume', data: { name: 'Resume.doc', size: '25 MB', type: 'Document' } },
          ],
        },
        {
          key: 'home',
          data: { name: 'Home', size: '20 MB', type: 'Folder' },
          children: [{ key: 'invoices', data: { name: 'Invoices', size: '20 MB', type: 'Text' } }],
        },
      ],
    },
    {
      key: 'pictures',
      data: { name: 'Pictures', size: '150 MB', type: 'Folder' },
      children: [
        { key: 'barcelona', data: { name: 'barcelona.jpg', size: '90 MB', type: 'Picture' } },
        { key: 'logo', data: { name: 'logo.png', size: '60 MB', type: 'Picture' } },
      ],
    },
    { key: 'readme', data: { name: 'README.md', size: '1 KB', type: 'Text' } },
  ];

  protected expandAll(): void {
    const all: Record<string, boolean> = {};
    const visit = (nodes: FxTreeNode[]) =>
      nodes.forEach((n) => {
        if (n.children) {
          all[n.key!] = true;
          visit(n.children);
        }
      });
    visit(this.files);
    this.expandedKeys.set(all);
  }
}
