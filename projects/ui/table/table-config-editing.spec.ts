import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FxTable } from './table';
import { FxTableColumn } from './column';
import { FxColumnEditor } from './table-column-editor';
import { FxTableEditEvent } from './table-edit-event';

interface Row {
  name: string;
  city: string;
}

@Component({
  imports: [FxTable, FxColumnEditor],
  template: `
    <fx-table
      [value]="rows()"
      [columns]="columns"
      (editComplete)="log('complete', $event)"
      (editCancel)="log('cancel', $event)"
    >
      <ng-template fxColumnEditor="name" let-row>
        <input [value]="row.name" (input)="row.name = $any($event.target).value" />
      </ng-template>
    </fx-table>
  `,
})
class Host {
  readonly rows = signal<Row[]>([{ name: 'Ada', city: 'London' }]);
  readonly columns: FxTableColumn<Row>[] = [
    { field: 'name', editable: true },
    { field: 'city', editable: true },
  ];
  readonly events: string[] = [];
  log(kind: string, event: FxTableEditEvent) {
    this.events.push(`${kind}:${event.field}`);
  }
}

describe('FxTable cell editing in config mode', () => {
  it('warns in dev mode about editable columns without an editor or with a type', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.columns.push({ field: 'sel', type: 'selection', editable: true });
    await fixture.whenStable();
    const messages = warn.mock.calls.map((call) => String(call[0]));
    warn.mockRestore();
    expect(messages.some((m) => m.includes('"city"') && m.includes('fxColumnEditor'))).toBe(true);
    expect(messages.some((m) => m.includes('"sel"') && m.includes('never editable'))).toBe(true);
    expect(messages.some((m) => m.includes('"name"'))).toBe(false);
  });

  it('opens an editable column with an editor, commits and cancels; other cells stay read-only', async () => {
    const fixture = TestBed.createComponent(Host);
    const root: HTMLElement = fixture.nativeElement;
    const stable = async () => {
      await fixture.whenStable();
      await fixture.whenStable();
    };
    await stable();
    const cells = () => Array.from(root.querySelectorAll<HTMLElement>('tbody td'));
    const input = () => root.querySelector<HTMLInputElement>('tbody input');
    const key = async (target: Element, name: string) => {
      target.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true }));
      await stable();
    };
    const type = async (value: string) => {
      input()!.value = value;
      input()!.dispatchEvent(new Event('input'));
      await stable();
    };

    // no editor template for city: read-only
    cells()[1].click();
    await stable();
    expect(input()).toBeNull();

    cells()[0].click();
    await stable();
    expect(document.activeElement).toBe(input());
    await type('Alan');
    await key(input()!, 'Enter');
    expect(input()).toBeNull();
    expect(cells()[0].textContent).toContain('Alan');

    await key(cells()[0], 'Enter');
    await type('Bob');
    await key(input()!, 'Escape');
    expect(fixture.componentInstance.rows()[0].name).toBe('Alan');
    expect(fixture.componentInstance.events).toEqual(['complete:name', 'cancel:name']);
  });
});

@Component({
  imports: [FxTable],
  template: `<fx-table [value]="rows" [columns]="columns" selectionMode="single" />`,
})
class SelectableHost {
  readonly rows: Row[] = [{ name: 'Ada', city: 'London' }];
  readonly columns: FxTableColumn<Row>[] = [{ field: 'name' }, { field: 'city' }];
}

describe('FxTable config mode without editors', () => {
  it('a click on a non-editable cell still selects the row', async () => {
    const fixture = TestBed.createComponent(SelectableHost);
    await fixture.whenStable();
    const row = fixture.nativeElement.querySelector('tbody tr') as HTMLElement;
    row.querySelector('td')!.click();
    await fixture.whenStable();
    expect(row.getAttribute('aria-selected')).toBe('true');
  });
});
