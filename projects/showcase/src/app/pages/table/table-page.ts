import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxButton } from '@flxg/ui/button';
import { FxTag } from '@flxg/ui/tag';
import { FxTable, FxTableCell, FxTableColumn } from '@flxg/ui/table';
import { SC_DOC } from '../../shared';
import { TABLE_API, TABLE_CODE } from './table-page.examples';

interface User {
  name: string;
  email: string;
  role: string;
  address: { city: string };
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, FxTable, FxTableCell, FxTag, FxButton],
  templateUrl: './table-page.html',
})
export default class TablePage {
  protected readonly code = TABLE_CODE;
  protected readonly api = TABLE_API;

  protected readonly users: User[] = [
    { name: 'Ada Lovelace', email: 'ada@example.com', role: 'Admin', address: { city: 'London' } },
    {
      name: 'Alan Turing',
      email: 'alan@example.com',
      role: 'Editor',
      address: { city: 'Wilmslow' },
    },
    {
      name: 'Grace Hopper',
      email: 'grace@example.com',
      role: 'Editor',
      address: { city: 'New York' },
    },
  ];
  protected readonly columns: FxTableColumn<User>[] = [
    { field: 'name', header: 'Name' },
    { field: 'email', header: 'Email' },
    { field: 'role', header: 'Role' },
    { field: 'address.city', header: 'City', align: 'end' },
  ];
  protected readonly loading = signal(true);
  protected readonly loaded = signal<User[]>([]);

  protected toggleLoading(): void {
    this.loading.update((value) => !value);
    if (!this.loading()) {
      this.loaded.set(this.users);
    }
  }
}
