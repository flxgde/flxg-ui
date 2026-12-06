import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FxTable } from './table';
import { FxTableColumn } from './column';
import { FxTableState } from './table-state';

interface Row {
  name: string;
}

@Component({
  imports: [FxTable],
  template: `<fx-table [value]="rows()" [columns]="columns" [(state)]="state" [rows]="2" />`,
})
class Host {
  readonly rows = signal<Row[]>(['c', 'b', 'a'].map((name) => ({ name })));
  readonly columns: FxTableColumn<Row>[] = [{ field: 'name', header: 'Name', sortable: true }];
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
    Array.from(root.querySelectorAll('tbody tr')).map((tr) => tr.textContent!.trim());
  return { host: fixture.componentInstance, root, names, stable };
}

describe('FxTable paging state', () => {
  it('shows the default report from the labels and hides the paginator without records', async () => {
    const t = await mount();
    expect(t.root.querySelector('[role=navigation]')!.textContent).toContain('Showing 1 to 2 of 3');

    t.host.rows.set([]);
    await t.stable();
    expect(t.root.querySelector('[role=navigation]')).toBeNull();
  });

  it('lets state.rows win over the rows input and does not track the page on sorting', async () => {
    const t = await mount();
    expect(t.names()).toEqual(['c', 'b']);

    t.host.state.set({ rows: 1 });
    await t.stable();
    expect(t.names()).toEqual(['c']);

    t.root.querySelector('th button')!.dispatchEvent(new MouseEvent('click'));
    await t.stable();
    expect(t.host.state()?.first).toBeUndefined();
    expect(t.names()).toEqual(['a']);
  });

  it('aligns a stored first to a page start and bases the next page on the shrunken result', async () => {
    const t = await mount();
    t.host.rows.set(Array.from({ length: 30 }, (_, i) => ({ name: `n${i}` })));
    t.host.state.set({ first: 5, rows: 10 });
    await t.stable();
    expect(t.names()[0]).toBe('n0');

    t.host.state.set({ first: 40, rows: 10 });
    await t.stable();
    t.host.rows.set(Array.from({ length: 15 }, (_, i) => ({ name: `n${i}` })));
    await t.stable();
    expect(t.names()[0]).toBe('n10');

    const previous = t.root.querySelector<HTMLButtonElement>('[aria-label*="revious"]')!;
    previous.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await t.stable();
    expect(t.host.state()?.first).toBe(0);
  });
});
