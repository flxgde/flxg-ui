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

    t.root.querySelector('[role=columnheader] button')!.dispatchEvent(new MouseEvent('click'));
    await t.stable();
    expect(t.host.events.at(-1)).toMatchObject({
      first: 0,
      rows: 2,
      sortField: 'name',
      sortOrder: 1,
    });
    const names = Array.from(t.root.querySelectorAll('[role=cell]')).map((c) =>
      c.textContent!.trim(),
    );
    expect(names).toEqual(['z', 'y']);
    expect(t.root.querySelector('[role=navigation]')!.textContent).toContain('of 50');

    const next = t.root.querySelector<HTMLElement>('[role=navigation] button[aria-label*=next i]')!;
    next.click();
    await t.stable();
    expect(t.host.events.at(-1)).toMatchObject({ first: 2, rows: 2, sortField: 'name' });
  });

  it('focuses the input of a text filter popover when it opens', async () => {
    const t = await mount();
    const funnel = t.root.querySelector<HTMLElement>('th fx-table-column-filter button')!;
    funnel.focus();
    funnel.click();
    await t.stable();
    const input = document.querySelector<HTMLInputElement>('.cdk-overlay-container input')!;
    expect(input).not.toBeNull();
    expect(document.activeElement).toBe(input);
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

@Component({
  imports: [FxTable],
  template: `<fx-table
    [value]="data"
    [columns]="columns"
    sortMode="multiple"
    stateStorage="session"
    stateKey="broken-spec"
  />`,
})
class BrokenStateHost {
  readonly data: Row[] = [{ name: 'a' }, { name: 'b' }];
  readonly columns: FxTableColumn<Row>[] = [{ field: 'name', header: 'Name', sortable: true }];
}

describe('FxTable with a broken stored state', () => {
  afterEach(() => sessionStorage.clear());

  it('drops invalid fields and still renders the rows', async () => {
    sessionStorage.setItem(
      'broken-spec',
      JSON.stringify({ multiSort: 5, globalFilter: {}, first: 'abc', rows: 'x' }),
    );
    const fixture = TestBed.createComponent(BrokenStateHost);
    await fixture.whenStable();
    const cells = Array.from<Element>(fixture.nativeElement.querySelectorAll('[role=cell]'));
    expect(cells.map((c) => c.textContent!.trim())).toEqual(['a', 'b']);
  });
});

@Component({
  imports: [FxTable],
  template: `<fx-table
    [value]="data"
    [columns]="columns"
    [state]="{ first: 2, rows: 2 }"
    lazy
    (lazyLoad)="events.push($event)"
  />`,
})
class NoTotalHost {
  readonly data: Row[] = [{ name: 'c' }, { name: 'd' }];
  readonly columns: FxTableColumn<Row>[] = [{ field: 'name', header: 'Name' }];
  readonly events: FxTableLazyLoadEvent[] = [];
}

describe('FxTable lazy mode without totalRecords', () => {
  it('keeps the requested page instead of clamping it to the first', async () => {
    const fixture = TestBed.createComponent(NoTotalHost);
    await fixture.whenStable();
    expect(fixture.componentInstance.events).toEqual([{ first: 2, rows: 2 }]);
    expect(fixture.nativeElement.querySelector('[role=navigation]')!.textContent).toContain('3');
  });
});
