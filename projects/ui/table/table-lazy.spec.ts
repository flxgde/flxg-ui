import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FxTable } from './table';
import { FxTableColumn } from './column';
import { FxTableLazyLoadEvent, FxTableState } from './table-state';

interface Row {
  name: string;
}

@Component({
  imports: [FxTable],
  template: `<fx-table
    [value]="rows()"
    [columns]="columns"
    [(state)]="state"
    [rows]="2"
    [totalRecords]="50"
    lazy
    stateStorage="session"
    stateKey="lazy-spec"
    (lazyLoad)="events.push($event)"
  />`,
})
class Host {
  readonly rows = signal<Row[]>(['z', 'y'].map((name) => ({ name })));
  readonly columns: FxTableColumn<Row>[] = [
    { field: 'name', header: 'Name', sortable: true, filter: 'text' },
  ];
  readonly state = signal<FxTableState | undefined>(undefined);
  readonly events: FxTableLazyLoadEvent[] = [];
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

describe('FxTable lazy mode and stateStorage', () => {
  afterEach(() => sessionStorage.clear());

  it('emits lazyLoad on init, sort and page; shows value unchanged; totalRecords drives the paginator', async () => {
    const t = await mount();
    expect(t.host.events).toEqual([{ first: 0, rows: 2 }]);

    t.root.querySelector('th button')!.dispatchEvent(new MouseEvent('click'));
    await t.stable();
    expect(t.host.events.at(-1)).toMatchObject({
      first: 0,
      rows: 2,
      sortField: 'name',
      sortOrder: 1,
    });
    const names = Array.from(t.root.querySelectorAll('tbody tr')).map((tr) =>
      tr.textContent!.trim(),
    );
    expect(names).toEqual(['z', 'y']);
    expect(t.root.querySelector('[role=navigation]')!.textContent).toContain('of 50');

    const next = Array.from(t.root.querySelectorAll<HTMLElement>('[role=navigation] button')).find(
      (b) => b.getAttribute('aria-label')?.toLowerCase().includes('next'),
    )!;
    next.click();
    await t.stable();
    expect(t.host.events.at(-1)).toMatchObject({ first: 2, rows: 2, sortField: 'name' });
  });

  it('restores a stored state before the first lazyLoad and writes changes back', async () => {
    sessionStorage.setItem(
      'lazy-spec',
      JSON.stringify({
        first: 4,
        rows: 2,
        sortField: 'name',
        sortOrder: -1,
        filters: { name: 'a' },
      }),
    );
    const t = await mount();
    expect(t.host.events).toEqual([
      { first: 4, rows: 2, sortField: 'name', sortOrder: -1, filters: { name: 'a' } },
    ]);

    t.host.state.update((s) => ({ ...s, first: 6 }));
    await t.stable();
    expect(JSON.parse(sessionStorage.getItem('lazy-spec')!).first).toBe(6);
  });
});
