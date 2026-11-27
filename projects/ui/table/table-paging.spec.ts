import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FxTable } from './table';
import { FxTableRowTemplate } from './table-row-template';
import { FxTableColumn } from './column';
import { FxTableState } from './table-state';

interface Row {
  name: string;
}

@Component({
  imports: [FxTable],
  template: `
    <fx-table
      [value]="rows()"
      [columns]="columns"
      [(state)]="state"
      [(rows)]="size"
      [rowsPerPageOptions]="[3, 5]"
      reportTemplate="{first}-{last} of {totalRecords}"
    />
  `,
})
class Host {
  readonly rows = signal<Row[]>(['g', 'f', 'e', 'd', 'c', 'b', 'a'].map((name) => ({ name })));
  readonly columns: FxTableColumn<Row>[] = [{ field: 'name', header: 'Name', sortable: true }];
  readonly state = signal<FxTableState | undefined>(undefined);
  readonly size = signal<number | undefined>(3);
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
  const button = (label: string) =>
    root.querySelector<HTMLButtonElement>(`[role=navigation] button[aria-label="${label}"]`)!;
  const click = async (el: Element) => {
    el.dispatchEvent(new MouseEvent('click'));
    await stable();
  };
  const report = () => root.querySelector('[role=navigation] span')!.textContent!.trim();
  return { fixture, host: fixture.componentInstance, root, names, button, click, report, stable };
}

describe('FxTable paging', () => {
  it('pages through the rows, writes first / rows to the state and exposes navigation semantics', async () => {
    const t = await mount();
    expect(t.names()).toEqual(['g', 'f', 'e']);
    expect(t.report()).toBe('1-3 of 7');
    expect(t.root.querySelector('[role=navigation]')!.getAttribute('aria-label')).toBe(
      'Pagination',
    );
    expect(t.button('Page 1').getAttribute('aria-current')).toBe('page');
    expect(t.button('First page').disabled).toBe(true);
    expect(t.button('Previous page').disabled).toBe(true);

    await t.click(t.button('Next page'));
    expect(t.names()).toEqual(['d', 'c', 'b']);
    expect(t.host.state()).toEqual({ first: 3, rows: 3 });
    expect(t.button('Page 2').getAttribute('aria-current')).toBe('page');
    expect(t.button('Page 1').getAttribute('aria-current')).toBeNull();

    await t.click(t.button('Last page'));
    expect(t.names()).toEqual(['a']);
    expect(t.report()).toBe('7-7 of 7');
    expect(t.button('Next page').disabled).toBe(true);
  });

  it('starts over on sorting and clamps the page when the result shrinks', async () => {
    const t = await mount();
    await t.click(t.button('Last page'));
    expect(t.host.state()?.first).toBe(6);

    t.host.rows.set(t.host.rows().slice(0, 4));
    await t.stable();
    expect(t.names()).toEqual(['d']);
    expect(t.report()).toBe('4-4 of 4');

    await t.click(t.root.querySelector('th button')!);
    expect(t.host.state()?.first).toBe(0);
    expect(t.names()).toEqual(['d', 'e', 'f']);
  });

  it('changes the page size through the select and keeps [(rows)] in sync', async () => {
    const t = await mount();
    await t.click(t.button('Next page'));
    const select = t.root.querySelector<HTMLElement>('fx-select')!;
    await t.click(select.querySelector('button, [role=combobox]')!);
    const option = Array.from(document.querySelectorAll<HTMLElement>('[role=option]')).find(
      (o) => o.textContent!.trim() === '5',
    )!;
    await t.click(option);
    expect(t.host.size()).toBe(5);
    expect(t.host.state()).toEqual({ first: 0, rows: 5 });
    expect(t.names().length).toBe(5);
  });
});

@Component({
  imports: [FxTable, FxTableRowTemplate],
  template: `
    <fx-table [value]="rows" [(state)]="state" [rows]="3">
      <ng-template fxTableRow let-row let-index="index" let-rowIndex="rowIndex">
        <tr>
          <td>{{ row }}:{{ index }}:{{ rowIndex }}</td>
        </tr>
      </ng-template>
    </fx-table>
  `,
})
class TemplateHost {
  readonly rows = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];
  readonly state = signal<FxTableState | undefined>({ first: 3, rows: 3 });
}

describe('FxTable row template rowIndex', () => {
  it('counts across pages while index counts within the page', async () => {
    const fixture = TestBed.createComponent(TemplateHost);
    await fixture.whenStable();
    const cells = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('tbody td'),
    ).map((td) => td.textContent!.trim());
    expect(cells).toEqual(['d:0:3', 'e:1:4', 'f:2:5']);
  });
});
