import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxTable, FxTableColumn, FxTableState } from '@flxgde/ui/table';

interface User {
  name: string;
  email: string;
  role: string;
  address: { city: string };
  age?: number | null;
}

@Component({
  selector: 'sc-table-sorting-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxTable, JsonPipe],
  template: `
    <div class="flex w-full flex-col gap-2">
      <fx-table [value]="users" [columns]="columns" [(state)]="state" label="Users" />
      <code class="text-xs text-fx-fg-muted">{{ state() | json }}</code>
    </div>
  `,
})
export class TableSortingExample {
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
    { field: 'name', header: 'Name', sortable: true },
    { field: 'role', header: 'Role', sortable: true },
    { field: 'age', header: 'Age', sortable: true, align: 'end' },
    { field: 'address.city', header: 'City' },
  ];
  // Optional initial sort; the table writes the user's choice back.
  protected readonly state = signal<FxTableState | undefined>({ sortField: 'name', sortOrder: 1 });
}
