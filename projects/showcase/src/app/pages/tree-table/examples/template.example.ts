import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxTreeNode } from '@flxgde/ui';
import { FX_TREE_TABLE } from '@flxgde/ui/tree-table';

@Component({
  selector: 'sc-tree-table-template-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FX_TREE_TABLE],
  template: `
    <fx-tree-table
      [value]="tasks"
      [(expandedKeys)]="expandedKeys"
      [(selection)]="selection"
      selectionMode="single"
      aria-label="Tasks"
    >
      <ng-template fxTreeTableHeader>
        <tr>
          <th scope="col">Task</th>
          <th scope="col" class="w-32">Owner</th>
          <th scope="col" class="w-32 text-end">Progress</th>
        </tr>
      </ng-template>
      <ng-template fxTreeTableRow let-row>
        <td>
          <fx-tree-table-toggler [row]="row">
            <span [class.font-semibold]="row.expandable">{{ row.node.data.title }}</span>
          </fx-tree-table-toggler>
        </td>
        <td>{{ row.node.data.owner }}</td>
        <td class="text-end tabular-nums">{{ row.node.data.progress }} %</td>
      </ng-template>
    </fx-tree-table>
  `,
})
export class TreeTableTemplateExample {
  protected readonly expandedKeys = signal<Record<string, boolean>>({ launch: true });
  protected readonly selection = signal<FxTreeNode | FxTreeNode[] | null>(null);
  protected readonly tasks: FxTreeNode[] = [
    {
      key: 'launch',
      data: { title: 'Launch 1.0', owner: 'Ada', progress: 60 },
      children: [
        { key: 'docs', data: { title: 'Write docs', owner: 'Grace', progress: 80 } },
        { key: 'qa', data: { title: 'Final QA', owner: 'Linus', progress: 40 } },
      ],
    },
    { key: 'retro', data: { title: 'Retrospective', owner: 'Ken', progress: 0 } },
  ];
}
