import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FxTable } from './table';
import { FxTableColumn } from './column';
import { FxTableFilter } from './table-filter-button';
import { FxTableHeaderTemplate } from './table-header-template';
import { FxTableRowTemplate } from './table-row-template';
import { FxTableState } from './table-state';

interface Row {
  name: string;
  role: string;
  team: number;
  dept: { id: number; label: string };
  letter: string;
}

const dev = { id: 1, label: 'Dev' };
const ops = { id: 2, label: 'Ops' };
const rows: Row[] = [
  { name: 'Ada', role: 'admin', team: 1, dept: dev, letter: 'a' },
  { name: 'Bob', role: 'user', team: 2, dept: ops, letter: 'b' },
  { name: 'Cleo', role: 'user', team: 1, dept: { id: 2, label: 'stale' }, letter: 'c' },
];
const letters = 'abcdefghi'.split('');

@Component({
  imports: [FxTable],
  template: `<fx-table
    [value]="rows"
    [columns]="columns"
    [(state)]="state"
    [filterDisplay]="display()"
  />`,
})
class ConfigHost {
  readonly rows = rows;
  readonly display = signal<'menu' | 'panel'>('panel');
  readonly state = signal<FxTableState | undefined>(undefined);
  readonly columns: FxTableColumn<Row>[] = [
    { field: 'name', header: 'Name' },
    { field: 'role', header: 'Role', filter: 'options', filterOptions: ['admin', 'user'] },
    {
      field: 'team',
      header: 'Team',
      filter: 'options',
      filterOptions: [
        { id: 1, title: 'Red' },
        { id: 2, title: 'Blue' },
      ],
      optionLabel: 'title',
      optionValue: 'id',
    },
    { field: 'dept', header: 'Dept', filter: 'options', filterOptions: [dev, ops], dataKey: 'id' },
    { field: 'letter', header: 'Letter', filter: 'options', filterOptions: letters },
  ];
}

@Component({
  imports: [FxTable, FxTableFilter, FxTableHeaderTemplate, FxTableRowTemplate],
  template: `
    <fx-table [value]="rows" [(state)]="state">
      <ng-template fxTableHeader>
        <tr>
          <th>Role <fx-table-filter field="role" type="options" [options]="roles" /></th>
        </tr>
      </ng-template>
      <ng-template fxTableRow let-row>
        <tr>
          <td>{{ row.role }}</td>
        </tr>
      </ng-template>
    </fx-table>
  `,
})
class TemplateHost {
  readonly rows = rows;
  readonly roles = ['admin', 'user'];
  readonly state = signal<FxTableState | undefined>(undefined);
}

async function mount<T extends ConfigHost | TemplateHost>(host: new () => T) {
  const fixture = TestBed.createComponent(host);
  const root: HTMLElement = fixture.nativeElement;
  const stable = async () => {
    await fixture.whenStable();
    await fixture.whenStable();
  };
  await stable();
  const cells = () =>
    Array.from(root.querySelectorAll('tbody tr')).map((tr) =>
      tr.querySelector('td')!.textContent!.trim(),
    );
  const group = (name: string) =>
    document.querySelector<HTMLElement>(`[role=group][aria-label="${name}"]`)!;
  const box = (name: string, label: string) =>
    Array.from(group(name).querySelectorAll<HTMLLabelElement>('label'))
      .find((l) => l.textContent!.trim() === label)!
      .querySelector('input')!;
  return { fixture, root, stable, cells, group, box };
}

describe('options filter', () => {
  it('filters with values, objects with optionValue and dataKey; an empty selection removes the filter', async () => {
    const t = await mount(ConfigHost);
    t.root.querySelector<HTMLElement>('fx-table-filter-toggle button')!.click();
    await t.stable();

    t.box('Role', 'user').click();
    await t.stable();
    expect(t.cells()).toEqual(['Bob', 'Cleo']);
    t.box('Team', 'Red').click();
    await t.stable();
    expect(t.cells()).toEqual(['Cleo']);
    expect(t.fixture.componentInstance.state()?.filters).toEqual({ role: ['user'], team: [1] });

    t.box('Role', 'user').click();
    t.box('Team', 'Red').click();
    await t.stable();
    expect(t.cells()).toEqual(['Ada', 'Bob', 'Cleo']);
    expect(t.fixture.componentInstance.state()?.filters).toEqual({});

    // equality by dataKey: Cleo's dept is `{ id: 2, label: 'stale' }`
    t.box('Dept', 'Ops').click();
    await t.stable();
    expect(t.cells()).toEqual(['Bob', 'Cleo']);
  });

  it('shows a search field from 8 options on and narrows the list', async () => {
    const t = await mount(ConfigHost);
    t.root.querySelector<HTMLElement>('fx-table-filter-toggle button')!.click();
    await t.stable();
    expect(t.group('Role').querySelector('input[type=search]')).toBeNull();

    const search = t.group('Letter').querySelector<HTMLInputElement>('input[type=search]')!;
    expect(t.group('Letter').querySelectorAll('input[type=checkbox]').length).toBe(9);
    search.value = 'C';
    search.dispatchEvent(new Event('input'));
    await t.stable();
    expect(t.group('Letter').querySelectorAll('input[type=checkbox]').length).toBe(1);
  });

  it('renders the list in the header popover and clears from there', async () => {
    const t = await mount(ConfigHost);
    t.fixture.componentInstance.display.set('menu');
    await t.stable();
    t.root.querySelector<HTMLButtonElement>('th button[aria-label="Filter Role"]')!.click();
    await t.stable();
    t.box('Role', 'admin').click();
    await t.stable();
    expect(t.cells()).toEqual(['Ada']);

    Array.from(document.querySelectorAll<HTMLButtonElement>('[role=dialog] button'))
      .find((b) => b.textContent!.trim() === 'Clear')!
      .click();
    await t.stable();
    expect(t.cells().length).toBe(3);
  });

  it('keeps a selected option that the search hides', async () => {
    const t = await mount(ConfigHost);
    t.root.querySelector<HTMLElement>('fx-table-filter-toggle button')!.click();
    await t.stable();
    t.box('Letter', 'a').click();
    const search = t.group('Letter').querySelector<HTMLInputElement>('input[type=search]')!;
    search.value = 'b';
    search.dispatchEvent(new Event('input'));
    await t.stable();
    t.box('Letter', 'b').click();
    await t.stable();
    expect(t.fixture.componentInstance.state()?.filters).toEqual({ letter: ['a', 'b'] });

    search.value = '';
    search.dispatchEvent(new Event('input'));
    await t.stable();
    expect(t.box('Letter', 'a').checked).toBe(true);
  });

  it('is removed by "Clear all" in the panel', async () => {
    const t = await mount(ConfigHost);
    t.root.querySelector<HTMLElement>('fx-table-filter-toggle button')!.click();
    await t.stable();
    t.box('Role', 'admin').click();
    await t.stable();
    expect(t.cells()).toEqual(['Ada']);

    Array.from(document.querySelectorAll<HTMLButtonElement>('button'))
      .find((b) => b.textContent!.trim() === 'Clear all')!
      .click();
    await t.stable();
    expect(t.fixture.componentInstance.state()?.filters ?? {}).toEqual({});
    expect(t.cells().length).toBe(3);
    expect(t.box('Role', 'admin').checked).toBe(false);
  });

  it('works as type="options" of fx-table-filter in template mode', async () => {
    const t = await mount(TemplateHost);
    t.root.querySelector<HTMLButtonElement>('th button[aria-label="Filter Role"]')!.click();
    await t.stable();
    t.box('Role', 'user').click();
    await t.stable();
    expect(t.cells()).toEqual(['user', 'user']);
  });
});
