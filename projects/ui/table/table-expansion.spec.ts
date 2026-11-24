import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FxTable } from './table';
import { FxTableColumn } from './column';
import { FxRowExpansion } from './table-row-expansion';
import { FxTableState } from './table-state';

interface Row {
  id?: number;
  name: string;
}

@Component({
  imports: [FxTable, FxRowExpansion],
  template: `
    <fx-table
      [value]="rows()"
      [columns]="columns"
      [(state)]="state"
      [(expandedRowKeys)]="expanded"
      [rows]="3"
      dataKey="id"
    >
      <ng-template fxRowExpansion let-row>
        <p class="detail">Details of {{ row.name }}</p>
      </ng-template>
    </fx-table>
  `,
})
class Host {
  readonly rows = signal<Row[]>(
    ['Ada', 'Alan', 'Anna', 'Bob', 'Cleo'].map((name, i) => ({ id: i + 1, name })),
  );
  readonly columns: FxTableColumn<Row>[] = [
    { field: 'toggle', type: 'expansion' },
    { field: 'name', header: 'Name', sortable: true },
  ];
  readonly state = signal<FxTableState | undefined>(undefined);
  readonly expanded = signal<Record<string, boolean>>({});
}

async function mount() {
  const fixture = TestBed.createComponent(Host);
  const root: HTMLElement = fixture.nativeElement;
  const stable = async () => {
    await fixture.whenStable();
    await fixture.whenStable();
  };
  await stable();
  const buttons = () => Array.from(root.querySelectorAll<HTMLButtonElement>('tbody button'));
  const texts = () =>
    Array.from(root.querySelectorAll('tbody tr')).map((tr) => tr.textContent!.trim());
  return { host: fixture.componentInstance, root, stable, buttons, texts };
}

describe('FxTable row expansion', () => {
  it('expands by dataKey below its row, follows sorting and paging, and exposes aria state', async () => {
    const t = await mount();
    expect(t.buttons()[1].getAttribute('aria-expanded')).toBe('false');
    expect(t.buttons()[1].hasAttribute('aria-controls')).toBe(false);

    t.buttons()[1].click();
    await t.stable();
    expect(t.host.expanded()).toEqual({ '2': true });
    expect(t.buttons()[1].getAttribute('aria-expanded')).toBe('true');
    expect(t.texts()).toEqual(['Ada', 'Alan', 'Details of Alan', 'Anna']);
    const controlled = t.root.querySelector(`#${t.buttons()[1].getAttribute('aria-controls')}`);
    expect(controlled?.textContent).toContain('Details of Alan');

    t.root.querySelector<HTMLButtonElement>('th button')!.click(); // sort ascending
    t.root.querySelector<HTMLButtonElement>('th button')!.click(); // descending
    await t.stable();
    expect(t.texts()).toEqual(['Cleo', 'Bob', 'Anna']);

    t.host.state.set({ sortField: 'name', sortOrder: 1, first: 0 });
    await t.stable();
    t.root
      .querySelector<HTMLButtonElement>('fx-table-paginator button[aria-label="Next page"]')!
      .click();
    await t.stable();
    t.root
      .querySelector<HTMLButtonElement>('fx-table-paginator button[aria-label="Previous page"]')!
      .click();
    await t.stable();
    expect(t.texts()).toEqual(['Ada', 'Alan', 'Details of Alan', 'Anna']);

    t.buttons()[1].click();
    await t.stable();
    expect(t.host.expanded()).toEqual({});
    expect(t.texts()).toEqual(['Ada', 'Alan', 'Anna']);
  });

  it('detail rows add no records to the paginator, and rows without a key cannot expand', async () => {
    const t = await mount();
    const report = () => t.root.querySelector('fx-table-paginator')!.textContent;
    expect(report()).toContain('of 5');
    t.buttons()[0].click();
    await t.stable();
    expect(t.texts()).toHaveLength(4);
    expect(report()).toContain('of 5');

    t.host.rows.set([{ name: 'No key' }]);
    await t.stable();
    expect(t.buttons()).toHaveLength(0);
    expect(t.texts()).toEqual(['No key']);
  });

  it('gives detail rows unique ids for keys that differ only in punctuation', async () => {
    const t = await mount();
    t.host.rows.set([
      { id: 'a-b' as unknown as number, name: 'One' },
      { id: 'a_b' as unknown as number, name: 'Two' },
    ]);
    await t.stable();
    t.buttons().forEach((button) => button.click());
    await t.stable();
    const ids = t.buttons().map((button) => button.getAttribute('aria-controls')!);
    expect(new Set(ids).size).toBe(2);
    ids.forEach((id) => expect(t.root.querySelectorAll(`[id="${id}"]`)).toHaveLength(1));
  });
});
