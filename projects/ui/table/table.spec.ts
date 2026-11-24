import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FxTable } from './table';
import { FxTableCell } from './table-cell';
import { FxTableColumn } from './column';

interface User {
  name: string;
  address: { city: string };
}

@Component({
  imports: [FxTable, FxTableCell],
  template: `
    <fx-table [value]="users()" [columns]="columns" [loading]="loading()" label="Users">
      <ng-template fxCell="name" let-user>
        <b class="name">{{ user.name.toUpperCase() }}</b>
      </ng-template>
    </fx-table>
  `,
})
class Host {
  readonly users = signal<User[]>([]);
  readonly loading = signal(false);
  readonly columns: FxTableColumn<User>[] = [
    { field: 'name', header: 'Name' },
    { field: 'address.city', header: 'City' },
  ];
}

async function mount() {
  const fixture = TestBed.createComponent(Host);
  const root: HTMLElement = fixture.nativeElement;
  const stable = async () => {
    await fixture.whenStable();
    await fixture.whenStable();
  };
  await stable();
  return { host: fixture.componentInstance, root, stable };
}

describe('FxTable', () => {
  it('renders headers, nested fields and custom cells, then the empty state', async () => {
    const t = await mount();
    const table = t.root.querySelector('table')!;
    expect(table.textContent).toContain('No records found');
    expect(Array.from(table.querySelectorAll('th')).map((th) => th.textContent!.trim())).toEqual([
      'Name',
      'City',
    ]);

    t.host.users.set([{ name: 'Ada', address: { city: 'London' } }]);
    await t.stable();
    const cells = Array.from(table.querySelectorAll('tbody td')).map((td) =>
      td.textContent!.trim(),
    );
    expect(cells).toEqual(['ADA', 'London']);
    expect(table.textContent).not.toContain('No records found');
  });

  it('shows placeholder rows and aria-busy while loading without data', async () => {
    const t = await mount();
    const table = t.root.querySelector('table')!;
    expect(table.getAttribute('aria-busy')).toBe('false');
    t.host.loading.set(true);
    await t.stable();
    expect(table.getAttribute('aria-busy')).toBe('true');
    expect(table.querySelectorAll('tbody tr').length).toBe(5);
    expect(table.textContent).not.toContain('No records found');
  });
});
