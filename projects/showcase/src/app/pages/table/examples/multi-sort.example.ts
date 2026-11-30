import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxCheckbox } from '@flxgde/ui/checkbox';
import { FxTable, FxTableColumn, FxTableState } from '@flxgde/ui/table';

interface User {
  name: string;
  email: string;
  role: string;
  address: { city: string };
  age?: number | null;
}

@Component({
  selector: 'sc-table-multi-sort-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxTable, FxCheckbox, JsonPipe],
  template: `
    <div class="flex w-full flex-col gap-2">
      <fx-checkbox [(value)]="additive"
        >Additive sort (plain clicks add columns, for touch)</fx-checkbox
      >
      <fx-table
        [value]="users"
        [columns]="columns"
        [(state)]="state"
        sortMode="multiple"
        removableSort
        [additiveSort]="additive()"
        label="Users"
      />
      <code class="text-xs text-fx-fg-muted">{{ state() | json }}</code>
    </div>
  `,
})
export class TableMultiSortExample {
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
  protected readonly additive = signal(false);
  // sortMode="multiple" stores the sort in `multiSort`, highest priority first.
  protected readonly state = signal<FxTableState | undefined>(undefined);
}
