import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxTable, FxTableColumn } from '@flxgde/ui/table';

interface User {
  name: string;
  email: string;
  role: string;
  address: { city: string };
  age?: number | null;
}

@Component({
  selector: 'sc-table-basic-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxTable],
  template: `<fx-table class="w-full" [value]="users" [columns]="columns" label="Users" />`,
})
export class TableBasicExample {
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
}
