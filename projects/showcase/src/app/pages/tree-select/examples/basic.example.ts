import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FxTreeNode } from '@flxgde/ui';
import { FxTreeSelect } from '@flxgde/ui/tree-select';

@Component({
  selector: 'sc-tree-select-basic-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxTreeSelect, FormsModule],
  template: `
    <div class="flex flex-col gap-3">
      <fx-tree-select
        class="w-72"
        aria-label="Folder"
        placeholder="Select a folder"
        showClear
        [options]="folders"
        [(ngModel)]="folder"
      />
      <p class="m-0 text-sm text-fx-fg-muted">Selected: {{ folder()?.label ?? 'none' }}</p>
    </div>
  `,
})
export class TreeSelectBasicExample {
  protected readonly folder = signal<FxTreeNode | null>(null);

  protected readonly folders: FxTreeNode[] = [
    {
      key: 'documents',
      label: 'Documents',
      children: [
        { key: 'work', label: 'Work' },
        { key: 'private', label: 'Private' },
      ],
    },
    {
      key: 'media',
      label: 'Media',
      children: [
        { key: 'photos', label: 'Photos' },
        { key: 'music', label: 'Music' },
      ],
    },
  ];
}
