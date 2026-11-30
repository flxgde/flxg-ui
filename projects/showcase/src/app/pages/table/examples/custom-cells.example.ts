import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxTag } from '@flxgde/ui/tag';
import { FxTable, FxTableCell, FxTableColumn } from '@flxgde/ui/table';

interface User {
  name: string;
  email: string;
  role: string;
  address: { city: string };
  age?: number | null;
}

@Component({
  selector: 'sc-table-custom-cells-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxTable, FxTableCell, FxTag],
  template: `
    <fx-table class="w-full" [value]="users" [columns]="columns">
      <ng-template fxCell="role" let-user>
        <fx-tag [severity]="user.role === 'Admin' ? 'info' : 'secondary'">{{ user.role }}</fx-tag>
      </ng-template>
    </fx-table>
  `,
})
export class TableCustomCellsExample {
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
