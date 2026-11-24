import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxButton } from '@flxg/ui/button';
import { FxInput } from '@flxg/ui/input';
import { FxTag } from '@flxg/ui/tag';
import { FxToggle } from '@flxg/ui/toggle';
import {
  FxTable,
  FxRowExpansion,
  FxTableCell,
  FxTableColumn,
  FxTableFilterTemplate,
  FxTableState,
} from '@flxg/ui/table';
import { SC_DOC } from '../../shared';
import { EXPANSION_COLUMNS, MEMBER_COLUMNS, Member, SELECTION_COLUMNS } from './table-page.columns';
import { TABLE_API } from './table-page.api';
import { TABLE_CODE } from './table-page.examples';

interface User {
  name: string;
  email: string;
  role: string;
  address: { city: string };
  age?: number | null;
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    JsonPipe,
    SC_DOC,
    FxTable,
    FxTableCell,
    FxRowExpansion,
    FxTableFilterTemplate,
    FxTag,
    FxButton,
    FxInput,
    FxToggle,
  ],
  templateUrl: './table-page.html',
})
export default class TablePage {
  protected readonly code = TABLE_CODE;
  protected readonly api = TABLE_API;

  protected readonly users: User[] = [
    {
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      role: 'Admin',
      address: { city: 'London' },
      age: 36,
    },
    {
      name: 'Alan Turing',
      email: 'alan@example.com',
      role: 'Editor',
      address: { city: 'Wilmslow' },
      age: 41,
    },
    {
      name: 'Grace Hopper',
      email: 'grace@example.com',
      role: 'Editor',
      address: { city: 'New York' },
      age: null,
    },
  ];
  protected readonly columns: FxTableColumn<User>[] = [
    { field: 'name', header: 'Name' },
    { field: 'email', header: 'Email' },
    { field: 'role', header: 'Role' },
    { field: 'address.city', header: 'City', align: 'end' },
  ];
  protected readonly sortableColumns: FxTableColumn<User>[] = [
    { field: 'name', header: 'Name', sortable: true },
    { field: 'role', header: 'Role', sortable: true },
    { field: 'age', header: 'Age', sortable: true, align: 'end' },
    { field: 'address.city', header: 'City' },
  ];
  protected readonly sortState = signal<FxTableState | undefined>({
    sortField: 'name',
    sortOrder: 1,
  });
  protected readonly multiState = signal<FxTableState | undefined>(undefined);
  protected readonly manyUsers: User[] = Array.from({ length: 23 }, (_, i) => ({
    name: `User ${i + 1}`,
    email: `user${i + 1}@example.com`,
    role: i % 3 === 0 ? 'Admin' : 'Editor',
    address: { city: ['London', 'Berlin', 'Paris', 'Rome'][i % 4] },
    age: 20 + ((i * 7) % 40),
  }));
  protected readonly members: Member[] = [
    { id: 1, name: 'Ada Lovelace', team: 'Core', active: true, joined: '2024-02-01' },
    { id: 2, name: 'Alan Turing', team: 'Core', active: false, joined: '2023-06-15' },
    { id: 3, name: 'Grace Hopper', team: 'Compilers', active: true, joined: '2024-09-30' },
    { id: 4, name: 'Linus Torvalds', team: 'Kernel', active: true, joined: '2022-11-20' },
    { id: 5, name: 'Margaret Hamilton', team: 'Compilers', active: false, joined: '2025-01-08' },
    { id: 6, name: 'Dennis Ritchie', team: 'Kernel', active: true, joined: '2023-03-03' },
  ];
  protected readonly selectionColumns = SELECTION_COLUMNS;
  protected readonly memberColumns = MEMBER_COLUMNS;
  protected readonly multiSelection = signal<Member[]>([]);
  protected readonly singleSelection = signal<Member | null>(null);
  protected readonly selectionState = signal<FxTableState | undefined>(undefined);

  protected readonly lastAction = signal('none');
  protected readonly watched = signal<Record<number, boolean>>({});

  protected setWatched(id: number, value: boolean): void {
    this.watched.update((current) => ({ ...current, [id]: value }));
    this.lastAction.set(`watch ${id}: ${value}`);
  }

  protected readonly expansionColumns = EXPANSION_COLUMNS;
  protected readonly expandedKeys = signal<Record<string, boolean>>({ '2': true });

  protected readonly teams = ['Core', 'Compilers', 'Kernel'];
  protected readonly filterColumns: FxTableColumn<Member>[] = [
    { field: 'name', header: 'Name', sortable: true, filter: 'text' },
    { field: 'team', header: 'Team', filter: 'custom', matchMode: 'in' },
    { field: 'active', header: 'Active', filter: 'boolean' },
    {
      field: 'joined',
      header: 'Joined since',
      filter: 'custom',
      filterFn: (value: string, filter: string) => value >= filter,
    },
  ];
  protected readonly filterState = signal<FxTableState | undefined>(undefined);
  protected readonly pageState = signal<FxTableState | undefined>(undefined);
  protected readonly pageRows = signal<number | undefined>(5);
  protected readonly loading = signal(true);
  protected readonly loaded = signal<User[]>([]);

  protected toggleTeam(team: string, selected: unknown, filter: (value: unknown) => void): void {
    const current = Array.isArray(selected) ? (selected as string[]) : [];
    filter(current.includes(team) ? current.filter((t) => t !== team) : [...current, team]);
  }

  protected isTeamSelected(team: string, selected: unknown): boolean {
    return Array.isArray(selected) && selected.includes(team);
  }

  protected toggleLoading(): void {
    this.loading.update((value) => !value);
    if (!this.loading()) {
      this.loaded.set(this.users);
    }
  }
}
