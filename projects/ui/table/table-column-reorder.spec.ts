import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import { FxTable } from './table';
import { FxTableColumn } from './column';
import { FxColumnReorderEvent } from './table-column-reorder-event';
import { FxTableState } from './table-state';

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
