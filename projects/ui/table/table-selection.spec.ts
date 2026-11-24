import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FxTable } from './table';
import { FxTableCell } from './table-cell';
import { FxTableColumn } from './column';
import { FxSelectionMode } from './table-selection';
import { FxTableState } from './table-state';

interface Row {
  id: number;
  name: string;
}

@Component({
  imports: [FxTable, FxTableCell],
  template: `
    <fx-table
      [value]="rows()"
      [columns]="columns"
      [(selection)]="selection"
      [(state)]="state"
      [selectionMode]="mode()"
      [rows]="2"
      dataKey="id"
    >
      <ng-template fxCell="name" let-row>
        <button class="inner" type="button">{{ row.name }}</button>
      </ng-template>
    </fx-table>
  `,
})
class Host {
  readonly mode = signal<FxSelectionMode>('multiple');
  readonly rows = signal<Row[]>(
    ['Ada', 'Alan', 'Anna', 'Bob', 'Cleo'].map((name, i) => ({ id: i + 1, name })),
  );
  readonly columns: FxTableColumn<Row>[] = [
    { field: 'pick', type: 'selection' },
    { field: 'name', header: 'Name', filter: 'text' },
  ];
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

describe('FxTable selection', () => {
  it('selects with dataKey, so re-fetched objects stay selected; interactive content does not toggle', async () => {
    const t = await mount();
    t.host.selection.set([{ id: 1, name: 'stale copy' }]);
    await t.stable();
    expect(t.rows()[0].getAttribute('aria-selected')).toBe('true');
    expect(t.rows()[1].getAttribute('aria-selected')).toBe('false');

    t.rows()[1].querySelector<HTMLElement>('.inner')!.click();
    await t.stable();
    expect(t.host.selection()).toHaveLength(1);

    t.rows()[1].click();
    await t.stable();
    expect(names(t.host.selection())).toEqual(['stale copy', 'Alan']);

    t.rows()[1].dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    await t.stable();
    expect(names(t.host.selection())).toEqual(['stale copy']);
    expect(t.rows()[1].tabIndex).toBe(0);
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
