import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FxTable } from './table';
import { FxTableFilter } from './table-filter-button';
import { FxTableHeaderTemplate } from './table-header-template';
import { FxRowExpansion } from './table-row-expansion';
import { FxTableRowTemplate } from './table-row-template';
import { FxSelectableRow } from './table-selectable-row';
import { FxSortable } from './table-sortable';
import { FxTableState } from './table-state';

interface Row {
  id: number;
  name: string;
}

const ROWS: Row[] = [
  { id: 1, name: 'Cleo' },
  { id: 2, name: 'Ada' },
  { id: 3, name: 'Bob' },
];

@Component({
  imports: [
    FxTable,
    FxTableHeaderTemplate,
    FxTableRowTemplate,
    FxRowExpansion,
    FxSortable,
    FxTableFilter,
    FxSelectableRow,
  ],
  template: `
    <fx-table id="a" [value]="rows" dataKey="id" [(expandedRowKeys)]="expanded">
      <ng-template fxTableHeader
        ><tr>
          <th fxSortable="name">Name</th>
        </tr></ng-template
      >
      <ng-template fxTableRow let-row
        ><tr>
          <td>{{ row.name }}</td>
        </tr></ng-template
      >
      <ng-template fxRowExpansion>
        <fx-table id="inner" [value]="rows">
          <ng-template fxTableHeader
            ><tr>
              <th fxSortable="name">Inner</th>
            </tr></ng-template
          >
          <ng-template fxTableRow let-row
            ><tr>
              <td>{{ row.name }}</td>
            </tr></ng-template
          >
        </fx-table>
      </ng-template>
    </fx-table>
    <fx-table id="b" [value]="rows">
      <ng-template fxTableHeader
        ><tr>
          <th fxSortable="name">Name</th>
        </tr></ng-template
      >
      <ng-template fxTableRow let-row
        ><tr>
          <td>{{ row.name }}</td>
        </tr></ng-template
      >
    </fx-table>

    <fx-table id="f" [value]="rows" [state]="filterState">
      <ng-template fxTableHeader>
        <tr>
          <th>
            Name
            @if (showFilter()) {
              <fx-table-filter field="name" [filterFn]="onlyBob" />
            }
          </th>
        </tr>
      </ng-template>
      <ng-template fxTableRow let-row
        ><tr>
          <td>{{ row.name }}</td>
        </tr></ng-template
      >
    </fx-table>

    <fx-table id="s" [value]="rows" selectionMode="multiple" [(selection)]="selection">
      <ng-template fxTableRow let-row
        ><tr [fxSelectableRow]="row">
          <td>{{ row.name }} <button type="button">go</button> <input /></td></tr
      ></ng-template>
    </fx-table>
  `,
})
class Host {
  readonly rows = ROWS;
  readonly expanded = signal<Record<string, boolean>>({ '1': true });
  readonly showFilter = signal(true);
  readonly filterState: FxTableState = { filters: { name: 'a' } };
  readonly onlyBob = (value: string) => value === 'Bob';
  readonly selection = signal<Row[]>([]);
}

async function mount() {
  const fixture = TestBed.createComponent(Host);
  const root: HTMLElement = fixture.nativeElement;
  const stable = async () => {
    await fixture.whenStable();
    await fixture.whenStable();
  };
  await stable();
  const names = (id: string) =>
    Array.from(root.querySelectorAll(`#${id} > div tbody > tr > td:first-child`))
      .filter((td) => td.closest('fx-table')!.id === id && !td.querySelector('table'))
      .map((td) => td.textContent!.trim());
  return { host: fixture.componentInstance, root, stable, names };
}

describe('FxTable template mode building blocks', () => {
  it('applies matchMode / filterFn of fx-table-filter and drops them on destroy', async () => {
    const t = await mount();
    expect(t.names('f')).toEqual(['Bob']);
    t.host.showFilter.set(false);
    await t.stable();
    expect(t.names('f')).toEqual(['Cleo', 'Ada', 'Bob']);
  });

  it('keeps sort state of two tables and a nested table apart', async () => {
    const t = await mount();
    const th = (id: string) =>
      Array.from(t.root.querySelectorAll<HTMLElement>('th[fxSortable]')).filter(
        (el) => el.closest('fx-table')!.id === id,
      )[0];
    th('b').click();
    await t.stable();
    expect(th('b').getAttribute('aria-sort')).toBe('ascending');
    expect(th('a').getAttribute('aria-sort')).toBe('none');
    expect(th('inner').getAttribute('aria-sort')).toBe('none');
    expect(t.names('b')).toEqual(['Ada', 'Bob', 'Cleo']);
    expect(t.names('a')).toEqual(['Cleo', 'Ada', 'Bob']);

    th('inner').click();
    await t.stable();
    expect(th('inner').getAttribute('aria-sort')).toBe('ascending');
    expect(th('a').getAttribute('aria-sort')).toBe('none');
    expect(th('b').getAttribute('aria-sort')).toBe('ascending');
  });

  it('fxSelectableRow: Enter / Space on the row toggles, keys and clicks on inner controls do not', async () => {
    const t = await mount();
    const row = () => t.root.querySelector<HTMLElement>('#s tbody tr')!;
    const key = (target: HTMLElement, k: string) =>
      target.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));

    key(row(), 'Enter');
    await t.stable();
    expect(t.host.selection()).toEqual([ROWS[0]]);
    key(row(), ' ');
    await t.stable();
    expect(t.host.selection()).toEqual([]);

    key(row().querySelector('button')!, 'Enter');
    key(row().querySelector('button')!, ' ');
    row().querySelector<HTMLElement>('button')!.click();
    row().querySelector<HTMLElement>('input')!.click();
    await t.stable();
    expect(t.host.selection()).toEqual([]);

    row().click();
    await t.stable();
    expect(t.host.selection()).toEqual([ROWS[0]]);
  });
});
