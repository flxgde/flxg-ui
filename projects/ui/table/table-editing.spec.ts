import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FxTable } from './table';
import { FxCellEditor } from './table-cell-editor';
import { FxCellInput } from './table-cell-input';
import { FxCellOutput } from './table-cell-output';
import { FxTableEditEvent } from './table-edit-event';
import { FxEditableCell } from './table-editable-cell';
import { FxTableRowTemplate } from './table-row-template';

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
    await t.stable();
    expect(t.input()).not.toBeNull();
    expect(document.activeElement).toBe(t.input());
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
});
