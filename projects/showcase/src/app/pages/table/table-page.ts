import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxButton } from '@flxg/ui/button';
import { FxTag } from '@flxg/ui/tag';
import { FxTable, FxTableCell, FxTableColumn, FxTableState } from '@flxg/ui/table';
import { SC_DOC } from '../../shared';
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
  imports: [JsonPipe, SC_DOC, FxTable, FxTableCell, FxTag, FxButton],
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
  protected readonly pageState = signal<FxTableState | undefined>(undefined);
  protected readonly pageRows = signal<number | undefined>(5);
  protected readonly loading = signal(true);
  protected readonly loaded = signal<User[]>([]);

  protected toggleLoading(): void {
    this.loading.update((value) => !value);
    if (!this.loading()) {
      this.loaded.set(this.users);
    }
  }
}
