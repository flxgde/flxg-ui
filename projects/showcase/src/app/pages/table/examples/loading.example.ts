import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxButton } from '@flxgde/ui/button';
import { FxTable, FxTableColumn } from '@flxgde/ui/table';

interface User {
  name: string;
  email: string;
  role: string;
  address: { city: string };
  age?: number | null;
}

@Component({
  selector: 'sc-table-loading-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxTable, FxButton],
  template: `
    <div class="flex w-full flex-col gap-3">
      <div>
        <button fxButton variant="outlined" size="sm" (click)="toggleLoading()">
          {{ loading() ? 'Finish loading' : 'Load again' }}
        </button>
      </div>
      <fx-table
        [value]="loaded()"
        [columns]="columns"
        [loading]="loading()"
        [loadingRows]="3"
        label="Users"
      />
    </div>
  `,
})
export class TableLoadingExample {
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
  protected readonly loading = signal(true);
  protected readonly loaded = signal<User[]>([]);

  protected toggleLoading(): void {
    this.loading.update((value) => !value);
    if (!this.loading()) {
      this.loaded.set(this.users);
    }
  }
}
