import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import { FxTable } from './table';
import { FxTableColumn } from './column';
import { FxColumnReorderEvent } from './table-column-reorder-event';
import { FxTableState } from './table-state';
import { FxTableHeaderTemplate } from './table-header-template';
import { FxTableRowTemplate } from './table-row-template';
import { FxReorderableColumn } from './table-reorderable-column';
import { orderColumns } from './table-column-order';

interface Row {
  name: string;
  city: string;
  age: number;
}

@Component({
  imports: [FxTable],
  template: `
    <fx-table
      [value]="rows"
      [columns]="columns"
      [reorderableColumns]="reorderable()"
      [(state)]="state"
      stateStorage="session"
      stateKey="reorder-spec"
      (columnReorder)="events.push($event)"
    />
  `,
})
class Host {
  readonly rows: Row[] = [{ name: 'Ada', city: 'London', age: 36 }];
  readonly columns: FxTableColumn<Row>[] = [
    { field: 'select', type: 'selection' },
    { field: 'name', header: 'Name' },
    { field: 'city', header: 'City' },
    { field: 'age', header: 'Age' },
  ];
  readonly reorderable = signal(true);
  readonly state = signal<FxTableState | undefined>(undefined);
  readonly events: FxColumnReorderEvent[] = [];
}

describe('FxTable column reorder', () => {
  beforeEach(() => sessionStorage.clear());

  const setup = async () => {
    const fixture = TestBed.createComponent(Host);
    const announce = vi.spyOn(TestBed.inject(LiveAnnouncer), 'announce');
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    const headers = () =>
      Array.from(root.querySelectorAll('thead th')).map((th) => th.textContent!.trim());
    const press = async (header: string, key: string) => {
      const th = Array.from(root.querySelectorAll('thead th')).find((c) =>
        c.textContent!.includes(header),
      )!;
      th.dispatchEvent(new KeyboardEvent('keydown', { key, altKey: true, bubbles: true }));
      await fixture.whenStable();
    };
    return { fixture, announce, headers, press };
  };

  it('moves a column with Alt+Arrow, announces it, emits and keeps the selection column in place', async () => {
    const { fixture, announce, headers, press } = await setup();
    const host = fixture.componentInstance;
    expect(headers()).toEqual(['Selection', 'Name', 'City', 'Age']);

    await press('Name', 'ArrowRight');
    expect(headers()).toEqual(['Selection', 'City', 'Name', 'Age']);
    expect(host.state()?.columnOrder).toEqual(['select', 'city', 'name', 'age']);
    expect(host.events).toHaveLength(1);
    expect(host.events[0]).toMatchObject({ previousIndex: 1, currentIndex: 2 });
    expect(announce).toHaveBeenCalledWith('Name moved to position 3 of 4');

    await press('City', 'ArrowLeft'); // already the first data column: nothing to move over
    expect(headers()).toEqual(['Selection', 'City', 'Name', 'Age']);
    expect(host.events).toHaveLength(1);
  });

  it('does nothing without reorderableColumns', async () => {
    const { fixture, headers, press } = await setup();
    fixture.componentInstance.reorderable.set(false);
    await fixture.whenStable();
    await press('Name', 'ArrowRight');
    expect(headers()).toEqual(['Selection', 'Name', 'City', 'Age']);
    expect(fixture.componentInstance.events).toHaveLength(0);
  });

  it('restores the order from storage, dropping unknown fields and appending new columns', async () => {
    sessionStorage.setItem(
      'reorder-spec',
      JSON.stringify({ columnOrder: ['age', 'gone', 'name'] }),
    );
    const { headers } = await setup();
    expect(headers()).toEqual(['Selection', 'Age', 'Name', 'City']);
  });
});

describe('FxTable column reorder: locked columns, focus, lazy', () => {
  @Component({
    imports: [FxTable, FxTableHeaderTemplate, FxTableRowTemplate, FxReorderableColumn],
    template: `
      <fx-table
        [value]="rows"
        [columns]="columns"
        reorderableColumns
        [lazy]="true"
        [totalRecords]="1"
        (lazyLoad)="loads.push($event)"
      >
        <ng-template fxTableHeader let-cols>
          <tr>
            @for (col of cols; track col.field) {
              <th
                [fxReorderableColumn]="col.field"
                [fxReorderableColumnDisabled]="col.field === 'a'"
              >
                {{ col.header }}
              </th>
            }
          </tr>
        </ng-template>
        <ng-template fxTableRow let-row let-cols="columns">
          <tr>
            @for (col of cols; track col.field) {
              <td>{{ row[col.field] }}</td>
            }
          </tr>
        </ng-template>
      </fx-table>
    `,
  })
  class LockedHost {
    readonly rows = [{ a: 1, b: 2, c: 3 }];
    readonly columns: FxTableColumn[] = [
      { field: 'a', header: 'A' },
      { field: 'b', header: 'B' },
      { field: 'c', header: 'C' },
    ];
    readonly loads: unknown[] = [];
  }

  it('keeps a locked column in place, keeps the focus on the moved header and does not reload lazy data', async () => {
    const fixture = TestBed.createComponent(LockedHost);
    await fixture.whenStable();
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    document.body.appendChild(root);
    const ths = () => Array.from(root.querySelectorAll<HTMLElement>('thead th'));
    const names = () => ths().map((th) => th.textContent!.trim());
    const press = async (key: string) => {
      (document.activeElement as HTMLElement).dispatchEvent(
        new KeyboardEvent('keydown', { key, altKey: true, bubbles: true }),
      );
      await fixture.whenStable();
      await fixture.whenStable();
    };
    const loadsBefore = fixture.componentInstance.loads.length;

    ths()[1].focus();
    expect(document.activeElement).toBe(ths()[1]);
    await press('ArrowLeft'); // would pass the locked A
    expect(names()).toEqual(['A', 'B', 'C']);
    await press('ArrowRight');
    expect(names()).toEqual(['A', 'C', 'B']);
    expect(document.activeElement).toBe(ths()[2]);
    await press('ArrowLeft');
    expect(names()).toEqual(['A', 'B', 'C']);
    expect(document.activeElement).toBe(ths()[1]);
    expect(fixture.componentInstance.loads.length).toBe(loadsBefore);
  });

  it('orderColumns never moves locked fields, whatever the order says (drag shifts everything in between)', () => {
    const cols: FxTableColumn[] = [{ field: 'a' }, { field: 'b' }, { field: 'c' }];
    const out = orderColumns(cols, ['b', 'a', 'c'], new Set(['a']));
    expect(out.map((c) => c.field)).toEqual(['a', 'b', 'c']);
  });
});
