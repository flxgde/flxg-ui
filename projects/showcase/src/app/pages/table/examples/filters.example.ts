import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxInput } from '@flxgde/ui/input';
import { FxTag } from '@flxgde/ui/tag';
import { FxTable, FxTableCell, FxTableColumn, FxTableState } from '@flxgde/ui/table';

interface Member {
  id: number;
  name: string;
  team: string;
  country: string;
  active: boolean;
  joined: string;
}

@Component({
  selector: 'sc-table-filters-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxTable, FxTableCell, FxTag, FxInput, JsonPipe],
  template: `
    <div class="flex w-full flex-col gap-2">
      <input
        fxInput
        #search
        placeholder="Search all columns"
        aria-label="Search all columns"
        (input)="dt.filterGlobal(search.value)"
      />
      <fx-table
        #dt
        [value]="members"
        [columns]="columns"
        [(state)]="state"
        [rows]="4"
        label="Members"
      >
        <ng-template fxCell="active" let-row>
          <fx-tag [severity]="row.active ? 'success' : 'secondary'">{{
            row.active ? 'Yes' : 'No'
          }}</fx-tag>
        </ng-template>
      </fx-table>
      <code class="text-xs text-fx-fg-muted">{{ state() | json }}</code>
    </div>
  `,
})
export class TableFiltersExample {
  protected readonly members: Member[] = [
    {
      id: 1,
      name: 'Ada Lovelace',
      country: 'UK',
      team: 'Core',
      active: true,
      joined: '2024-02-01',
    },
    {
      id: 2,
      name: 'Alan Turing',
      country: 'UK',
      team: 'Core',
      active: false,
      joined: '2023-06-15',
    },
    {
      id: 3,
      name: 'Grace Hopper',
      country: 'US',
      team: 'Compilers',
      active: true,
      joined: '2024-09-30',
    },
    {
      id: 4,
      name: 'Linus Torvalds',
      country: 'FI',
      team: 'Kernel',
      active: true,
      joined: '2022-11-20',
    },
    {
      id: 5,
      name: 'Margaret Hamilton',
      country: 'US',
      team: 'Compilers',
      active: false,
      joined: '2025-01-08',
    },
    {
      id: 6,
      name: 'Dennis Ritchie',
      country: 'US',
      team: 'Kernel',
      active: true,
      joined: '2023-03-03',
    },
  ];
  protected readonly columns: FxTableColumn<Member>[] = [
    { field: 'name', header: 'Name', sortable: true, filter: 'text' },
    {
      field: 'team',
      header: 'Team',
      filter: 'options',
      filterOptions: ['Core', 'Compilers', 'Kernel'],
    },
    { field: 'active', header: 'Active', filter: 'boolean' },
    { field: 'joined', header: 'Joined', filter: 'date', matchMode: 'between' },
  ];
  // Filters are part of the state: { filters: { name: 'ad', active: true }, globalFilter: 'core' }.
  protected readonly state = signal<FxTableState | undefined>(undefined);
}
