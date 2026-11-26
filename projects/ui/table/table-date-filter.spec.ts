import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FxTable } from './table';
import { FxTableColumn } from './column';
import { matchesFilter } from './table-filter';
import { FxTableState } from './table-state';

interface Row {
  name: string;
  joined: Date | string | number;
}

const rows: Row[] = [
  { name: 'Ada', joined: new Date(2026, 0, 10, 23, 30) },
  { name: 'Bob', joined: '2026-01-20' },
  { name: 'Cleo', joined: new Date(2026, 1, 5, 8).toISOString() },
  { name: 'Dan', joined: new Date(2026, 2, 1).getTime() },
  { name: 'Eve', joined: 'not a date' },
];

@Component({
  imports: [FxTable],
  template: `<fx-table
    [value]="rows"
    [columns]="columns"
    [(state)]="state"
    [filterDisplay]="display()"
  />`,
})
class Host {
  readonly rows = rows;
  readonly display = signal<'menu' | 'panel'>('menu');
  readonly state = signal<FxTableState | undefined>(undefined);
  readonly columns: FxTableColumn<Row>[] = [
    { field: 'name', header: 'Name' },
    { field: 'joined', header: 'Joined', filter: 'date', matchMode: 'between' },
  ];
}

async function mount(state?: FxTableState, display: 'menu' | 'panel' = 'menu') {
  const fixture = TestBed.createComponent(Host);
  fixture.componentInstance.state.set(state);
  fixture.componentInstance.display.set(display);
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
  const click = async (el: Element) => {
    el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await stable();
  };
  const press = async (key: string) => {
    document.activeElement!.dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
    );
    await stable();
  };
  const overlay = (selector: string) =>
    document.querySelector<HTMLElement>(`.cdk-overlay-container ${selector}`);
  return { host: fixture.componentInstance, root, names, click, press, overlay, stable };
}

describe('table date filter', () => {
  const column = (matchMode?: 'dateIs' | 'dateBefore' | 'dateAfter' | 'between') => ({
    filter: 'date' as const,
    matchMode,
  });

  it('matches by day: dateIs, dateBefore, dateAfter, between with an open end; Date, ISO and timestamp cells', () => {
    const jan20 = new Date(2026, 0, 20, 12);
    expect(matchesFilter(rows[0].joined, new Date(2026, 0, 10), column())).toBe(true);
    expect(matchesFilter(rows[1].joined, jan20, column())).toBe(true);
    expect(matchesFilter(rows[2].joined, jan20, column())).toBe(false);
    expect(matchesFilter(rows[4].joined, jan20, column())).toBe(false);
    expect(matchesFilter(rows[1].joined, jan20, column('dateBefore'))).toBe(false);
    expect(matchesFilter(rows[0].joined, jan20, column('dateBefore'))).toBe(true);
    expect(matchesFilter(rows[3].joined, jan20, column('dateAfter'))).toBe(true);

    const between = column('between');
    const range = { start: jan20, end: new Date(2026, 1, 5) };
    expect(matchesFilter(rows[1].joined, range, between)).toBe(true); // inclusive start
    expect(matchesFilter(rows[2].joined, range, between)).toBe(true); // inclusive end, later time of day
    expect(matchesFilter(rows[0].joined, range, between)).toBe(false);
    expect(matchesFilter(rows[3].joined, range, between)).toBe(false);
    const open = { start: jan20, end: null };
    expect(matchesFilter(rows[3].joined, open, between)).toBe(true);
    expect(matchesFilter(rows[0].joined, open, between)).toBe(false);
  });

  it('accepts ISO strings as filter values, as they come back from stateStorage', async () => {
    const stored = JSON.parse(
      JSON.stringify({
        filters: { joined: { start: new Date(2026, 0, 15), end: new Date(2026, 1, 5) } },
      }),
    ) as FxTableState;
    const t = await mount(stored);
    expect(t.names()).toEqual(['Bob', 'Cleo']);
    expect(t.root.querySelector('th button[aria-label="Filter Joined"]')).not.toBeNull();
  });

  it('Escape closes the calendar first, then the popover', async () => {
    const t = await mount();
    await t.click(t.root.querySelector('th button[aria-label="Filter Joined"]')!);
    const picker = t.overlay('fx-datepicker')!;
    await t.click(picker.querySelector('button[aria-haspopup=dialog]')!);
    expect(t.overlay('fx-calendar')).not.toBeNull();

    await t.press('Escape');
    expect(t.overlay('fx-calendar')).toBeNull();
    expect(t.overlay('fx-datepicker')).not.toBeNull();

    await t.press('Escape');
    expect(t.overlay('fx-datepicker')).toBeNull();
  });

  it('Escape closes the calendar, not the filter panel', async () => {
    const t = await mount(undefined, 'panel');
    await t.click(t.root.querySelector('fx-table-filter-toggle button')!);
    const panel = t.root.querySelector('fx-table-filter-panel')!;
    await t.click(panel.querySelector('button[aria-haspopup=dialog]')!);
    expect(t.overlay('fx-calendar')).not.toBeNull();

    await t.press('Escape');
    expect(t.overlay('fx-calendar')).toBeNull();
    expect(t.root.querySelector('fx-table-filter-panel')).not.toBeNull();
  });
});
