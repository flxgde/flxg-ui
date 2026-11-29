import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FxTable } from './table';
import { FxToggle } from '@flxg/ui/toggle';
import { FxTableCell } from './table-cell';
import { FxTableColumn } from './column';
import { FxSelectionMode } from './table-selection';
import { FxTableState } from './table-state';

interface Row {
  id: number;
  name: string;
}

@Component({
  imports: [FxTable, FxTableCell, FxToggle],
  template: `
    <fx-table
      [value]="rows()"
      [columns]="columns()"
      [selectOnRowClick]="onRowClick()"
      [(selection)]="selection"
      [(state)]="state"
      [selectionMode]="mode()"
      [rows]="2"
      dataKey="id"
    >
      <ng-template fxCell="name" let-row>
        <button type="button">{{ row.name }}</button>
        <fx-toggle aria-label="Watch" />
      </ng-template>
    </fx-table>
  `,
})
class Host {
  readonly mode = signal<FxSelectionMode>('multiple');
  readonly rows = signal<Row[]>(
    ['Ada', 'Alan', 'Anna', 'Bob', 'Cleo'].map((name, i) => ({ id: i + 1, name })),
  );
  readonly onRowClick = signal(true);
  readonly columns = signal<FxTableColumn<Row>[]>([
    { field: 'pick', type: 'selection' },
    { field: 'name', header: 'Name', filter: 'text' },
  ]);
  readonly selection = signal<Row[] | Row | null>([]);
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
  const rows = () => Array.from(root.querySelectorAll<HTMLElement>('tbody tr'));
  const header = () => root.querySelector<HTMLInputElement>('thead input[type=checkbox]')!;
  return { host: fixture.componentInstance, stable, rows, header };
}

const names = (selection: unknown) => (selection as Row[]).map((row) => row.name);

/** The button the cell template renders with the row's name (row 1 is "Alan"). */
const nameButton = (row: Element, name = 'Alan') =>
  [...row.querySelectorAll<HTMLButtonElement>('button')].find(
    (b) => b.textContent?.trim() === name,
  )!;

describe('FxTable selection', () => {
  it('selects with dataKey, so re-fetched objects stay selected; interactive content does not toggle', async () => {
    const t = await mount();
    t.host.selection.set([{ id: 1, name: 'stale copy' }]);
    await t.stable();
    expect(t.rows()[0].getAttribute('aria-selected')).toBe('true');
    expect(t.rows()[1].getAttribute('aria-selected')).toBe('false');

    nameButton(t.rows()[1]).click();
    await t.stable();
    expect(t.host.selection()).toHaveLength(1);

    t.rows()[1].click();
    await t.stable();
    expect(names(t.host.selection())).toEqual(['stale copy', 'Alan']);

    t.rows()[1].dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    await t.stable();
    expect(names(t.host.selection())).toEqual(['stale copy']);
  });

  it('inner controls, keys from them and text selection never toggle; no tabindex with a selection column', async () => {
    const t = await mount();
    const row = t.rows()[1];
    row.querySelector<HTMLElement>('fx-toggle button')!.click();
    for (const key of ['Enter', ' ']) {
      nameButton(row).dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    }
    await t.stable();
    expect(t.host.selection()).toEqual([]);
    expect(row.hasAttribute('tabindex')).toBe(false);

    const cell = row.querySelector('td:last-child')!;
    window.getSelection()!.selectAllChildren(cell);
    row.click();
    window.getSelection()!.removeAllRanges();
    await t.stable();
    expect(t.host.selection()).toEqual([]);
  });

  it('without a selection column rows are focusable; selectOnRowClick off leaves the checkbox', async () => {
    const t = await mount();
    t.host.columns.set([{ field: 'name', header: 'Name' }]);
    await t.stable();
    expect(t.rows()[0].tabIndex).toBe(0);

    t.host.columns.set([
      { field: 'pick', type: 'selection' },
      { field: 'name', header: 'Name' },
    ]);
    t.host.onRowClick.set(false);
    await t.stable();
    t.rows()[0].click();
    await t.stable();
    expect(t.host.selection()).toEqual([]);
    t.rows()[0].querySelector<HTMLInputElement>('input[type=checkbox]')!.click();
    await t.stable();
    expect(names(t.host.selection())).toEqual(['Ada']);
  });

  it('single mode replaces the selection and deselects on a second click', async () => {
    const t = await mount();
    t.host.mode.set('single');
    t.host.selection.set(null);
    await t.stable();
    t.rows()[0].click();
    await t.stable();
    t.rows()[1].click();
    await t.stable();
    expect((t.host.selection() as Row).name).toBe('Alan');
    expect(t.header()).toBeNull();
    t.rows()[1].click();
    await t.stable();
    expect(t.host.selection()).toBeNull();
  });

  it('the header checkbox covers the filtered result on all pages and is tri-state', async () => {
    const t = await mount();
    t.host.state.set({ filters: { name: 'a' } }); // Ada, Alan, Anna (3 rows on 2 pages)
    await t.stable();
    expect(t.header().checked).toBe(false);

    t.rows()[0].click();
    await t.stable();
    expect(t.header().indeterminate).toBe(true);

    t.header().click();
    await t.stable();
    expect(names(t.host.selection())).toEqual(['Ada', 'Alan', 'Anna']);
    expect(t.header().checked).toBe(true);
    expect(t.header().indeterminate).toBe(false);

    t.host.selection.update((sel) => [...(sel as Row[]), { id: 4, name: 'Bob' }]);
    await t.stable();
    t.header().click();
    await t.stable();
    expect(names(t.host.selection())).toEqual(['Bob']);
  });
});
