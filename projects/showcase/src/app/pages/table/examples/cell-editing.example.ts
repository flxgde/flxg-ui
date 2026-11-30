import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FxInput } from '@flxgde/ui/input';
import { FxSelect } from '@flxgde/ui/select';
import { FX_TABLE, FxTableEditEvent } from '@flxgde/ui/table';

interface Person {
  id: number;
  name: string;
  city: string;
  locked: boolean;
}

// Click, Enter or F2 opens a cell, Enter commits, Escape cancels (first closes the select popup), Tab moves on,
// a click outside commits.
@Component({
  selector: 'sc-table-cell-editing-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, FxInput, FxSelect, FX_TABLE],
  template: `
    <div class="flex w-full flex-col gap-2">
      <fx-table
        [value]="people"
        label="People"
        (editInit)="log('init', $event)"
        (editComplete)="log('complete', $event)"
        (editCancel)="log('cancel', $event)"
      >
        <ng-template fxTableHeader>
          <tr>
            <th>Name</th>
            <th>City</th>
          </tr>
        </ng-template>
        <ng-template fxTableRow let-person>
          <tr>
            <td [fxEditableCell]="person" fxEditableCellField="name">
              <fx-cell-editor>
                <ng-template fxCellInput>
                  <input fxInput aria-label="Name" [(ngModel)]="person.name" />
                </ng-template>
                <ng-template fxCellOutput>{{ person.name }}</ng-template>
              </fx-cell-editor>
            </td>
            <td
              [fxEditableCell]="person"
              fxEditableCellField="city"
              [fxEditableCellDisabled]="person.locked"
            >
              <fx-cell-editor>
                <ng-template fxCellInput>
                  <fx-select aria-label="City" [options]="cities" [(ngModel)]="person.city" />
                </ng-template>
                <ng-template fxCellOutput>{{ person.city }}</ng-template>
              </fx-cell-editor>
            </td>
          </tr>
        </ng-template>
      </fx-table>
      <code class="text-xs text-fx-fg-muted">Last event: {{ last() }}</code>
    </div>
  `,
})
export class TableCellEditingExample {
  protected readonly people: Person[] = [
    { id: 1, name: 'Ada Lovelace', city: 'London', locked: false },
    { id: 2, name: 'Alan Turing', city: 'Wilmslow', locked: true },
    { id: 3, name: 'Grace Hopper', city: 'New York', locked: false },
  ];
  protected readonly cities = ['London', 'Wilmslow', 'New York', 'Berlin'];
  protected readonly last = signal('none');

  protected log(kind: string, event: FxTableEditEvent<Person>): void {
    this.last.set(`${kind} ${event.field} of ${event.row.name} (row ${event.index})`);
  }
}
