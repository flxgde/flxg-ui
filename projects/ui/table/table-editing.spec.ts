import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FxSelect } from '@flxgde/ui/select';
import { FxTable } from './table';
import { FxCellEditor } from './table-cell-editor';
import { FxCellInput } from './table-cell-input';
import { FxCellOutput } from './table-cell-output';
import { FxTableEditEvent } from './table-edit-event';
import { FxEditableCell } from './table-editable-cell';
import { FxTableRowTemplate } from './table-row-template';
import { FxSelectableRow } from './table-selectable-row';
import { FxTableState } from './table-state';

interface Row {
  id: number;
  name: string;
  city: string;
}

@Component({
  imports: [FxTable, FxTableRowTemplate, FxEditableCell, FxCellEditor, FxCellInput, FxCellOutput],
  template: `
    <fx-table
      [value]="rows()"
      [rows]="pageSize()"
      [(state)]="state"
      (editInit)="log('init', $event)"
      (editComplete)="log('complete', $event)"
      (editCancel)="log('cancel', $event)"
    >
      <ng-template fxTableRow let-row>
        <tr>
          <td [fxEditableCell]="row" fxEditableCellField="name">
            <fx-cell-editor>
              <ng-template fxCellInput
                ><input [value]="row.name" (input)="row.name = $any($event.target).value"
              /></ng-template>
              <ng-template fxCellOutput>{{ row.name }}</ng-template>
            </fx-cell-editor>
          </td>
          <td
            [fxEditableCell]="row"
            fxEditableCellField="city"
            [fxEditableCellDisabled]="row.id === 2"
          >
            <fx-cell-editor>
              <ng-template fxCellInput
                ><input [value]="row.city" (input)="row.city = $any($event.target).value"
              /></ng-template>
              <ng-template fxCellOutput>{{ row.city }}</ng-template>
            </fx-cell-editor>
          </td>
          <td><button type="button">other</button></td>
        </tr>
      </ng-template>
    </fx-table>
    <p class="outside">outside</p>
  `,
})
class Host {
  readonly rows = signal<Row[]>([
    { id: 1, name: 'Ada', city: 'London' },
    { id: 2, name: 'Bob', city: 'Paris' },
  ]);
  readonly pageSize = signal<number | undefined>(undefined);
  readonly state = signal<FxTableState | undefined>(undefined);
  readonly events: string[] = [];
  log(kind: string, event: FxTableEditEvent) {
    this.events.push(`${kind}:${event.field}:${event.index}:${event.row.id}`);
  }
}

async function mount() {
  const fixture = TestBed.createComponent(Host);
  const root: HTMLElement = fixture.nativeElement;
  const stable = async () => {
    await fixture.whenStable();
    await fixture.whenStable();
  };
  await stable();
  const cells = () => Array.from(root.querySelectorAll<HTMLElement>('tbody td'));
  const input = () => root.querySelector<HTMLInputElement>('tbody input');
  const key = async (target: Element, name: string, init: KeyboardEventInit = {}) => {
    target.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, ...init }));
    await stable();
  };
  const type = async (value: string) => {
    input()!.value = value;
    input()!.dispatchEvent(new Event('input'));
    await stable();
  };
  return { host: fixture.componentInstance, root, stable, cells, input, key, type };
}

describe('FxTable cell editing', () => {
  it('opens on click and focuses the input, Enter commits once and keeps the value', async () => {
    const t = await mount();
    expect(t.input()).toBeNull();
    t.cells()[0].click();
    // no await: a key press right after the click must already land in the input
    expect(document.activeElement).toBe(t.input());
    await t.stable();
    expect(t.input()).not.toBeNull();
    await t.type('Alan');
    await t.key(t.input()!, 'Enter');
    expect(t.input()).toBeNull();
    expect(t.cells()[0].textContent).toContain('Alan');
    expect(t.host.events).toEqual(['init:name:0:1', 'complete:name:0:1']);
    expect(document.activeElement).toBe(t.cells()[0]);
  });

  it('Escape restores the value and emits editCancel', async () => {
    const t = await mount();
    await t.key(t.cells()[0], 'Enter');
    await t.type('Alan');
    await t.key(t.input()!, 'Escape');
    expect(t.host.rows()[0].name).toBe('Ada');
    expect(t.cells()[0].textContent).toContain('Ada');
    expect(t.host.events).toEqual(['init:name:0:1', 'cancel:name:0:1']);
  });

  it('Tab commits and edits the next editable cell, Shift+Tab goes back', async () => {
    const t = await mount();
    t.cells()[0].click();
    await t.stable();
    await t.type('Alan');
    await t.key(t.input()!, 'Tab');
    expect(t.host.events).toEqual(['init:name:0:1', 'complete:name:0:1', 'init:city:0:1']);
    expect(t.input()!.value).toBe('London');
    expect(document.activeElement).toBe(t.input());
    await t.key(t.input()!, 'Tab', { shiftKey: true });
    expect(t.input()!.value).toBe('Alan');
    // the cell leaves the tab order while editing, so Shift+Tab from the input does not land on it
    expect(t.cells()[0].getAttribute('tabindex')).toBe('-1');
    await t.key(t.input()!, 'Enter');
    expect(t.cells()[0].getAttribute('tabindex')).toBe('0');
  });

  it('does not open a disabled cell, and a click outside commits', async () => {
    const t = await mount();
    const disabled = t.cells()[4];
    disabled.click();
    await t.stable();
    expect(t.input()).toBeNull();
    expect(disabled.hasAttribute('tabindex')).toBe(false);

    t.cells()[0].click();
    await t.stable();
    await t.type('Alan');
    t.root.querySelector<HTMLElement>('.outside')!.click();
    await t.stable();
    expect(t.input()).toBeNull();
    expect(t.host.events).toEqual(['init:name:0:1', 'complete:name:0:1']);
  });

  it('Tab at the edge commits and lets the browser move on; a page change commits with index -1', async () => {
    const t = await mount();
    t.cells()[3].click();
    await t.stable();
    const tab = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
    t.input()!.dispatchEvent(tab);
    await t.stable();
    expect(tab.defaultPrevented).toBe(false);
    expect(t.host.events).toEqual(['init:name:1:2', 'complete:name:1:2']);

    t.host.events.length = 0;
    t.host.pageSize.set(1);
    await t.stable();
    t.cells()[0].click();
    await t.stable();
    t.host.state.set({ first: 1, rows: 1 });
    await t.stable();
    expect(t.host.events).toEqual(['init:name:0:1', 'complete:name:-1:1']);
    expect(t.input()).toBeNull();
  });
});

@Component({
  imports: [
    FxTable,
    FxTableRowTemplate,
    FxEditableCell,
    FxCellEditor,
    FxCellInput,
    FxCellOutput,
    FxSelect,
    FxSelectableRow,
  ],
  template: `
    <fx-table [value]="rows" selectionMode="single" [(selection)]="selected">
      <ng-template fxTableRow let-row>
        <tr [fxSelectableRow]="row">
          <td [fxEditableCell]="row" fxEditableCellField="city">
            <fx-cell-editor>
              <ng-template fxCellInput>
                <fx-select
                  [options]="cities"
                  [value]="row.city"
                  (valueChange)="row.city = $event"
                />
                <button type="button" (click)="clicks = clicks + 1">go</button>
              </ng-template>
              <ng-template fxCellOutput>{{ row.city }}</ng-template>
            </fx-cell-editor>
          </td>
        </tr>
      </ng-template>
    </fx-table>
  `,
})
class SelectHost {
  readonly rows = [{ id: 1, name: 'Ada', city: 'Berlin' }];
  readonly cities = ['Berlin', 'Vienna'];
  readonly selected = signal<unknown>(null);
  clicks = 0;
}

describe('FxTable cell editing with other controls', () => {
  it('a second Escape right after the popup closed cancels the edit', async () => {
    const fixture = TestBed.createComponent(SelectHost);
    const root: HTMLElement = fixture.nativeElement;
    await fixture.whenStable();
    root.querySelector<HTMLElement>('tbody td')!.click();
    await fixture.whenStable();
    const trigger = root.querySelector<HTMLElement>('[role=combobox]')!;
    trigger.click();
    await fixture.whenStable();
    const escape = () =>
      trigger.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
      );
    escape();
    // no waiting: the closing popup is still attached while it leaves
    escape();
    await fixture.whenStable();
    expect(root.querySelector('[role=combobox]')).toBeNull();
  });

  it('Escape closes the select popup first and cancels on the second press; Enter on a button does not commit', async () => {
    const fixture = TestBed.createComponent(SelectHost);
    const root: HTMLElement = fixture.nativeElement;
    const stable = async () => {
      await fixture.whenStable();
      await fixture.whenStable();
    };
    await stable();
    const cell = root.querySelector<HTMLElement>('tbody td')!;
    cell.click();
    await stable();
    // the click on the cell does not select the row
    expect(root.querySelector('tbody tr')!.getAttribute('aria-selected')).toBe('false');
    const trigger = () => root.querySelector<HTMLElement>('[role=combobox]')!;
    const key = async (target: Element, name: string) => {
      target.dispatchEvent(
        new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }),
      );
      await stable();
    };
    const button = root.querySelector<HTMLElement>('button:not([role])')!;
    const enter = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
    button.dispatchEvent(enter);
    await stable();
    expect(enter.defaultPrevented).toBe(false);
    expect(trigger()).not.toBeNull();

    trigger().click();
    await stable();
    expect(trigger().getAttribute('aria-expanded')).toBe('true');
    await key(trigger(), 'Escape');
    expect(trigger().getAttribute('aria-expanded')).toBe('false');
    expect(trigger()).not.toBeNull();
    await key(trigger(), 'Escape');
    expect(root.querySelector('[role=combobox]')).toBeNull();
  });
});
