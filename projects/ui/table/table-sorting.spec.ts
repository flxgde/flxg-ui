import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideFxUi } from '@flxgde/ui';
import { FxTable } from './table';
import { FxTableColumn } from './column';
import { FxSortMeta } from './table-sort';
import { FxTableState } from './table-state';

interface Row {
  name: string;
  team: string;
  note?: string;
}

@Component({
  imports: [FxTable],
  template: `
    <fx-table
      [value]="rows"
      [columns]="columns"
      [(state)]="state"
      [sortMode]="mode()"
      [customSort]="custom()"
      [removableSort]="removable()"
      [additiveSort]="additive()"
    />
  `,
})
class Host {
  readonly rows: Row[] = [
    { name: 'b', team: 'x' },
    { name: 'a', team: 'y' },
    { name: 'c', team: 'x' },
    { name: 'ä', team: 'y' },
  ];
  readonly columns: FxTableColumn<Row>[] = [
    { field: 'name', header: 'Name', sortable: true },
    { field: 'team', header: 'Team', sortable: true },
    { field: 'note', header: 'Note' },
  ];
  readonly state = signal<FxTableState | undefined>(undefined);
  readonly removable = signal(true);
  readonly additive = signal(false);
  readonly mode = signal<'single' | 'multiple'>('single');
  readonly custom = signal<
    ((rows: readonly Row[], sort: readonly FxSortMeta[]) => Row[]) | undefined
  >(undefined);
}

async function mount(locale?: string) {
  TestBed.configureTestingModule({ providers: [provideFxUi({ locale })] });
  const fixture = TestBed.createComponent(Host);
  const root: HTMLElement = fixture.nativeElement;
  const stable = async () => {
    await fixture.whenStable();
    await fixture.whenStable();
  };
  await stable();
  const headers = () => Array.from(root.querySelectorAll('th'));
  const names = () =>
    Array.from(root.querySelectorAll('tbody tr')).map((tr) =>
      tr.querySelector('td')!.textContent!.trim(),
    );
  const click = async (index: number, init: MouseEventInit = {}) => {
    headers()[index].querySelector('button')!.dispatchEvent(new MouseEvent('click', init));
    await stable();
  };
  const aria = () => headers().map((th) => th.getAttribute('aria-sort'));
  return { host: fixture.componentInstance, names, click, aria, stable, headers };
}

describe('FxTable sorting', () => {
  it('sorts by header click with aria-sort, locale and removable cycle; only sortable columns get a button', async () => {
    const t = await mount('sv');
    expect(t.aria()).toEqual(['none', 'none', null]);
    expect(t.headers()[2].querySelector('button')).toBeNull();
    expect(t.names()).toEqual(['b', 'a', 'c', 'ä']);

    await t.click(0);
    expect(t.names()).toEqual(['a', 'b', 'c', 'ä']); // sv: ä after z
    expect(t.aria()).toEqual(['ascending', 'none', null]);
    expect(t.host.state()).toEqual(expect.objectContaining({ sortField: 'name', sortOrder: 1 }));

    await t.click(0);
    expect(t.names()).toEqual(['ä', 'c', 'b', 'a']);
    expect(t.aria()[0]).toBe('descending');

    await t.click(0);
    expect(t.names()).toEqual(['b', 'a', 'c', 'ä']);
    expect(t.aria()).toEqual(['none', 'none', null]);

    await t.click(1);
    await t.click(0);
    expect(t.aria()).toEqual(['ascending', 'none', null]); // single mode: one column only
  });

  it('multi sort: ctrl click adds a tie-breaker, plain click starts over; state can be preset', async () => {
    const t = await mount('en');
    t.host.mode.set('multiple');
    await t.stable();
    await t.click(1);
    await t.click(0, { ctrlKey: true });
    expect(t.names()).toEqual(['b', 'c', 'a', 'ä']);
    expect(t.aria()).toEqual(['ascending', 'ascending', null]);
    expect(t.host.state()?.multiSort).toEqual([
      { field: 'team', order: 1 },
      { field: 'name', order: 1 },
    ]);

    await t.click(0);
    expect(t.host.state()?.multiSort).toEqual([{ field: 'name', order: 1 }]);

    t.host.state.set({
      multiSort: [
        { field: 'team', order: -1 },
        { field: 'name', order: -1 },
      ],
    });
    await t.stable();
    expect(t.names()).toEqual(['ä', 'a', 'c', 'b']);
  });

  it('additiveSort: plain clicks add columns and cycle them, removable ends in removed', async () => {
    const t = await mount('en');
    t.host.mode.set('multiple');
    t.host.additive.set(true);
    await t.stable();
    await t.click(1);
    await t.click(0);
    expect(t.host.state()?.multiSort).toEqual([
      { field: 'team', order: 1 },
      { field: 'name', order: 1 },
    ]);
    await t.click(1);
    expect(t.host.state()?.multiSort).toEqual([
      { field: 'team', order: -1 },
      { field: 'name', order: 1 },
    ]);
    await t.click(1);
    expect(t.host.state()?.multiSort).toEqual([{ field: 'name', order: 1 }]);

    t.host.removable.set(false);
    await t.stable();
    await t.click(0);
    await t.click(0);
    expect(t.host.state()?.multiSort).toEqual([{ field: 'name', order: 1 }]);
  });

  it('customSort replaces the built-in comparison and receives the sort columns', async () => {
    const t = await mount('en');
    const seen: FxSortMeta[][] = [];
    t.host.custom.set((rows, sort) => {
      seen.push([...sort]);
      return [...rows].sort((a, b) => b.name.localeCompare(a.name));
    });
    await t.stable();
    expect(seen).toEqual([]); // not called without an active sort
    await t.click(1);
    expect(seen.at(-1)).toEqual([{ field: 'team', order: 1 }]);
    expect(t.names()).toEqual(['c', 'b', 'ä', 'a']);
  });

  it('falls back to the built-in sort when customSort returns undefined', async () => {
    const t = await mount('en');
    await t.click(1);
    const builtIn = t.names();
    let called = false;
    t.host.custom.set(() => {
      called = true;
      return undefined as never;
    });
    await t.stable();
    expect(called).toBe(true);
    expect(t.names()).toEqual(builtIn);
  });
});
