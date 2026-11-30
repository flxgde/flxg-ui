import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxTable, FxTableColumn, FxTableState } from '@flxgde/ui/table';

interface User {
  name: string;
  role: string;
  address: { city: string };
  age: number;
}

@Component({
  selector: 'sc-table-paginator-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxTable, JsonPipe],
  template: `
    <div class="flex w-full flex-col gap-2">
      <fx-table
        [value]="users"
        [columns]="columns"
        [(state)]="state"
        [(rows)]="rows"
        [rowsPerPageOptions]="[5, 10, 20]"
        label="Users"
      />
      <code class="text-xs text-fx-fg-muted">rows: {{ rows() }}, {{ state() | json }}</code>
    </div>
  `,
})
export class TablePaginatorExample {
  protected readonly users: User[] = Array.from({ length: 23 }, (_, i) => ({
    name: `User ${i + 1}`,
    role: i % 3 === 0 ? 'Admin' : 'Editor',
    address: { city: ['London', 'Berlin', 'Paris', 'Rome'][i % 4] },
    age: 20 + ((i * 7) % 40),
  }));
  protected readonly columns: FxTableColumn<User>[] = [
    { field: 'name', header: 'Name', sortable: true },
    { field: 'role', header: 'Role', sortable: true },
    { field: 'age', header: 'Age', sortable: true, align: 'end' },
    { field: 'address.city', header: 'City' },
  ];
  // Setting `rows` shows the paginator; [(rows)] follows the rows-per-page select.
  protected readonly rows = signal<number | undefined>(5);
  protected readonly state = signal<FxTableState | undefined>(undefined);
}
