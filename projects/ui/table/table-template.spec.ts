import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FxTable } from './table';
import { FxTableCaption } from './table-caption';
import { FxTableCheckbox } from './table-checkbox';
import { FxTableEmpty } from './table-empty';
import { FxTableFilter } from './table-filter-button';
import { FxTableHeaderCheckbox } from './table-header-checkbox';
import { FxTableHeaderTemplate } from './table-header-template';
import { FxRowExpansion } from './table-row-expansion';
import { FxRowToggler } from './table-row-toggler';
import { FxTableRowTemplate } from './table-row-template';
import { FxSelectableRow } from './table-selectable-row';
import { FxSortable } from './table-sortable';
import { FxTableSortIcon } from './table-sort-icon';

interface Row {
  id: number;
  name: string;
  meta?: object;
}

@Component({
  imports: [
    FxTable,
    FxTableHeaderTemplate,
    FxTableRowTemplate,
    FxTableCaption,
    FxTableEmpty,
    FxRowExpansion,
    FxSortable,
    FxTableSortIcon,
    FxTableFilter,
    FxSelectableRow,
    FxTableCheckbox,
    FxTableHeaderCheckbox,
    FxRowToggler,
  ],
  template: `
    <fx-table
      #dt
      [value]="rows()"
      [(selection)]="selection"
      [(expandedRowKeys)]="expanded"
      selectionMode="multiple"
      dataKey="id"
    >
      <ng-template fxTableCaption>
        <input class="search" (input)="dt.filterGlobal($any($event.target).value)" />
      </ng-template>
      <ng-template fxTableHeader>
        <tr>
          <th><fx-table-header-checkbox /></th>
          <th fxSortable="name">Name <fx-table-sort-icon /> <fx-table-filter field="name" /></th>
          <th></th>
        </tr>
      </ng-template>
      <ng-template fxTableRow let-row let-index="index">
        <tr [fxSelectableRow]="row">
          <td><fx-table-checkbox [row]="row" /></td>
          <td>{{ index }}:{{ row.name }}</td>
          <td><button type="button" [fxRowToggler]="row">toggle</button></td>
        </tr>
      </ng-template>
      <ng-template fxRowExpansion let-row
        ><p>Details of {{ row.name }}</p></ng-template
      >
      <ng-template fxTableEmpty><b>Nobody here</b></ng-template>
    </fx-table>
  `,
})
class Host {
  readonly rows = signal<Row[]>([
    { id: 1, name: 'Cleo', meta: { a: 1 } },
    { id: 2, name: 'Ada' },
    { id: 3, name: 'Bob' },
  ]);
  readonly selection = signal<Row[]>([]);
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
  const texts = () =>
    Array.from(root.querySelectorAll('tbody tr')).map((tr) => tr.textContent!.trim());
  const rowEls = () => Array.from(root.querySelectorAll<HTMLElement>('tbody tr'));
  const search = (text: string) => {
    const input = root.querySelector<HTMLInputElement>('.search')!;
    input.value = text;
    input.dispatchEvent(new Event('input'));
    return stable();
  };
  return { host: fixture.componentInstance, root, stable, texts, rowEls, search };
}

describe('FxTable template mode', () => {
  it('sorts via fxSortable and exposes aria-sort', async () => {
    const t = await mount();
    const th = t.root.querySelector<HTMLElement>('th[fxSortable]')!;
    expect(th.getAttribute('aria-sort')).toBe('none');
    th.click();
    await t.stable();
    expect(th.getAttribute('aria-sort')).toBe('ascending');
    expect(t.texts().map((text) => text.replace(/toggle$/, ''))).toEqual([
      '0:Ada',
      '1:Bob',
      '2:Cleo',
    ]);
    th.click();
    await t.stable();
    expect(th.getAttribute('aria-sort')).toBe('descending');
  });

  it('selects via row click and checkboxes, the header checkbox covers the filtered result', async () => {
    const t = await mount();
    t.rowEls()[1].click();
    await t.stable();
    expect(t.host.selection().map((r) => r.id)).toEqual([2]);
    expect(t.rowEls()[1].getAttribute('aria-selected')).toBe('true');
    expect(t.rowEls()[1].hasAttribute('tabindex')).toBe(false);

    await t.search('o');
    const header = t.root.querySelector<HTMLInputElement>('thead input[type=checkbox]')!;
    header.click();
    await t.stable();
    expect(t.host.selection().map((r) => r.id)).toEqual([2, 1, 3]);
    header.click();
    await t.stable();
    expect(t.host.selection().map((r) => r.id)).toEqual([2]);
  });

  it('expands rows with the row toggler and renders fxRowExpansion', async () => {
    const t = await mount();
    const toggler = t.root.querySelector<HTMLButtonElement>('tbody button')!;
    expect(toggler.getAttribute('aria-expanded')).toBe('false');
    toggler.click();
    await t.stable();
    expect(t.host.expanded()).toEqual({ '1': true });
    expect(toggler.getAttribute('aria-expanded')).toBe('true');
    expect(t.texts()[1]).toBe('Details of Cleo');
    expect(t.host.selection()).toEqual([]);
  });

  it('shows the empty template and the global filter works without columns', async () => {
    const t = await mount();
    await t.search('ad');
    expect(t.texts()).toHaveLength(1);
    await t.search('[object');
    expect(t.texts()).toEqual(['Nobody here']);
  });
});
