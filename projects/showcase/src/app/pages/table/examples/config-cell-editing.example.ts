import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FxInput } from '@flxgde/ui/input';
import { FxSelect } from '@flxgde/ui/select';
import { FxTable, FxTableColumn, FxColumnEditor, FxTableEditEvent } from '@flxgde/ui/table';

interface Person {
  name: string;
  city: string;
  note: string;
}

// Columns with `editable: true` + an `fxColumnEditor` template per field; same keys and events as template mode.
@Component({
  selector: 'sc-table-config-cell-editing-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, FxInput, FxSelect, FxTable, FxColumnEditor],
  template: `
    <div class="flex w-full flex-col gap-2">
      <fx-table
        [value]="people"
        [columns]="columns"
        label="People"
        (editComplete)="log('complete', $event)"
        (editCancel)="log('cancel', $event)"
      >
        <ng-template fxColumnEditor="name" let-person>
          <input fxInput aria-label="Name" [(ngModel)]="person.name" />
        </ng-template>
        <ng-template fxColumnEditor="city" let-person>
          <fx-select aria-label="City" [options]="cities" [(ngModel)]="person.city" />
        </ng-template>
      </fx-table>
      <code class="text-xs text-fx-fg-muted">Last event: {{ last() }}</code>
    </div>
  `,
})
export class TableConfigCellEditingExample {
  protected readonly columns: FxTableColumn<Person>[] = [
    { field: 'name', header: 'Name', editable: true },
    { field: 'city', header: 'City', editable: true },
    { field: 'note', header: 'Note (read-only)' },
  ];
  protected readonly people: Person[] = [
    { name: 'Ada Lovelace', city: 'London', note: 'First programmer' },
    { name: 'Alan Turing', city: 'Wilmslow', note: 'Computability' },
    { name: 'Grace Hopper', city: 'New York', note: 'Compilers' },
  ];
  protected readonly cities = ['London', 'Wilmslow', 'New York', 'Berlin'];
  protected readonly last = signal('none');

  protected log(kind: string, event: FxTableEditEvent<Person>): void {
    this.last.set(`${kind} ${event.field} of ${event.row.name} (row ${event.index})`);
  }
}
