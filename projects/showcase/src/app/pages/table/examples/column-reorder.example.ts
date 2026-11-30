import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxTable, FxTableColumn, FxTableState } from '@flxgde/ui/table';

interface Member {
  id: number;
  name: string;
  team: string;
  country: string;
}

@Component({
  selector: 'sc-table-column-reorder-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxTable],
  template: `
    <div class="flex w-full flex-col gap-2">
      <fx-table
        [value]="members"
        [columns]="columns"
        [(state)]="state"
        reorderableColumns
        selectionMode="multiple"
        dataKey="id"
        stateStorage="session"
        stateKey="showcase-table-column-reorder"
        label="Members"
      />
      <code class="text-xs text-fx-fg-muted">
        Order: {{ state()?.columnOrder?.join(', ') ?? 'original' }}
      </code>
    </div>
  `,
})
export class TableColumnReorderExample {
  protected readonly columns: FxTableColumn<Member>[] = [
    { field: 'select', type: 'selection' },
    { field: 'name', header: 'Name', sortable: true },
    { field: 'team', header: 'Team', sortable: true },
    { field: 'country', header: 'Country' },
  ];
  protected readonly members: Member[] = [
    { id: 1, name: 'Ada Lovelace', team: 'Analytics', country: 'UK' },
    { id: 2, name: 'Grace Hopper', team: 'Compilers', country: 'US' },
    { id: 3, name: 'Alan Turing', team: 'Research', country: 'UK' },
  ];
  protected readonly state = signal<FxTableState | undefined>(undefined);
}
