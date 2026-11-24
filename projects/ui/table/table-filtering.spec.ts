import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FxTable } from './table';
import { FxTableColumn } from './column';
import { FxTableFilterTemplate } from './table-filter-template';
import { FxTableState } from './table-state';

interface Row {
  name: string;
  team: string;
  active: boolean;
}

@Component({
  imports: [FxTable, FxTableFilterTemplate],
  template: `
    <fx-table
      [value]="rows"
      [columns]="columns"
      [(state)]="state"
      [rows]="2"
      [globalFilterFields]="['name']"
    >
      <ng-template fxFilter="team" let-value let-filter="filter">
        <button id="pick" (click)="filter(value === 'x' ? null : 'x')">pick {{ value }}</button>
      </ng-template>
    </fx-table>
  `,
})
class Host {
  readonly rows: Row[] = [
    { name: 'Ada', team: 'x', active: true },
    { name: 'Alan', team: 'y', active: false },
    { name: 'Anna', team: 'x', active: true },
    { name: 'Bob', team: 'x', active: false },
    { name: 'Cleo', team: 'y', active: true },
  ];
  readonly columns: FxTableColumn<Row>[] = [
    { field: 'name', header: 'Name', sortable: true, filter: 'text' },
    { field: 'team', header: 'Team', filter: 'custom' },
    { field: 'active', header: 'Active', filter: 'boolean' },
  ];
  readonly state = signal<FxTableState | undefined>(undefined);
}

async function mount() {
  const fixture = TestBed.createComponent(Host);
  const root: HTMLElement = fixture.nativeElement;
  const stable = async () => {
    await fixture.whenStable();
    await fixture.whenStable();
  };
  await stable();
  const names = () =>
    Array.from(root.querySelectorAll('tbody tr')).map((tr) =>
      tr.querySelector('td')!.textContent!.trim(),
    );
  const trigger = (header: string) =>
    root.querySelector<HTMLButtonElement>(`th button[aria-label="Filter ${header}"]`)!;
  const panel = () => document.querySelector<HTMLElement>('.cdk-overlay-container [role=dialog]')!;
  const click = async (el: Element) => {
    el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await stable();
  };
  const type = async (input: HTMLInputElement, text: string) => {
    input.value = text;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await stable();
  };
  return { host: fixture.componentInstance, root, names, trigger, panel, click, type, stable };
}

describe('FxTable filtering', () => {
  it('filters through the column popovers, then sorts and pages, starting over on the first page', async () => {
    const t = await mount();
    const sortButton = t.root.querySelector('th button')!;
    await t.click(sortButton); // ascending
    await t.click(sortButton); // descending
    expect(t.names()).toEqual(['Cleo', 'Bob']);

    t.host.state.update((state) => ({ ...state, first: 2 }));
    await t.stable();
    expect(t.names()).toEqual(['Anna', 'Alan']);

    await t.click(t.trigger('Name'));
    expect(t.trigger('Name').getAttribute('aria-expanded')).toBe('true');
    await t.type(t.panel().querySelector('input')!, 'AN');
    expect(t.host.state()?.filters).toEqual({ name: 'AN' });
    expect(t.host.state()?.first).toBe(0);
    expect(t.names()).toEqual(['Anna', 'Alan']);

    await t.type(t.panel().querySelector('input')!, 'zzz');
    expect(t.names()).toEqual(['No records found']);
    const clear = Array.from(t.panel().querySelectorAll('button')).find(
      (b) => b.textContent!.trim() === 'Clear',
    )!;
    await t.click(clear);
    expect(t.host.state()?.filters).toEqual({});
    expect(t.names().length).toBe(2);
  });

  it('boolean filter is tri-state and false is an active filter', async () => {
    const t = await mount();
    await t.click(t.trigger('Active'));
    const choices = () =>
      Array.from(t.panel().querySelectorAll<HTMLButtonElement>('[aria-pressed]'));
    expect(choices().map((b) => b.getAttribute('aria-pressed'))).toEqual(['false', 'false']);

    await t.click(choices()[1]);
    expect(t.host.state()?.filters).toEqual({ active: false });
    await t.click(t.panel().querySelector('[aria-pressed=true]')!);
    expect(t.host.state()?.filters).toEqual({});

    await t.click(choices()[0]);
    expect(t.host.state()?.filters).toEqual({ active: true });
  });

  it('custom filter template gets the value and a filter callback; global filter uses globalFilterFields', async () => {
    const t = await mount();
    await t.click(t.trigger('Team'));
    await t.click(t.panel().querySelector('#pick')!);
    expect(t.host.state()?.filters).toEqual({ team: 'x' });
    expect(t.panel().querySelector('#pick')!.textContent).toContain('pick x');

    t.host.state.set({ globalFilter: 'o' });
    await t.stable();
    expect(t.names()).toEqual(['Bob', 'Cleo']);
  });
});
