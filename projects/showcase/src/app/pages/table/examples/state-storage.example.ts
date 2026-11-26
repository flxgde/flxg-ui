import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxTable, FxTableColumn, FxTableState } from '@flxg/ui/table';

interface Member {
  id: number;
  name: string;
  team: string;
  country: string;
  active: boolean;
  joined: string;
}

@Component({
  selector: 'sc-table-state-storage-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxTable, JsonPipe],
  template: `
    <div class="flex w-full flex-col gap-2">
      <p class="m-0 text-sm text-fx-fg-muted">
        Sort, filter or change the page, then reload: the state is restored from sessionStorage.
      </p>
      <fx-table
        [value]="members"
        [columns]="columns"
        [(state)]="state"
        [rows]="3"
        stateStorage="session"
        stateKey="showcase-table-state-storage"
        label="Members"
      />
      <code class="text-xs text-fx-fg-muted">{{ state() | json }}</code>
    </div>
  `,
})
export class TableStateStorageExample {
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
      sortable: true,
      filter: 'options',
      filterOptions: ['Core', 'Compilers', 'Kernel'],
    },
    { field: 'active', header: 'Active', filter: 'boolean' },
  ];
  protected readonly state = signal<FxTableState | undefined>(undefined);
}
