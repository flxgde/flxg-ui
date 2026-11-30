import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FX_TABLE, FxTableColumn } from '@flxgde/ui/table';

interface Member {
  name: string;
  team: string;
  country: string;
}

@Component({
  selector: 'sc-table-template-column-reorder-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FX_TABLE],
  template: `
    <fx-table [value]="members" [columns]="columns" reorderableColumns label="Members">
      <ng-template fxTableHeader let-columns>
        <tr>
          @for (column of columns; track column.field) {
            <th
              [fxReorderableColumn]="column.field"
              [fxReorderableColumnDisabled]="column.field === 'name'"
            >
              {{ column.header }}
            </th>
          }
        </tr>
      </ng-template>
      <ng-template fxTableRow let-member let-columns="columns">
        <tr>
          @for (column of columns; track column.field) {
            <td>{{ member[column.field] }}</td>
          }
        </tr>
      </ng-template>
    </fx-table>
  `,
})
export class TableTemplateColumnReorderExample {
  protected readonly columns: FxTableColumn<Member>[] = [
    { field: 'name', header: 'Name' },
    { field: 'team', header: 'Team' },
    { field: 'country', header: 'Country' },
  ];
  protected readonly members: Member[] = [
    { name: 'Ada Lovelace', team: 'Analytics', country: 'UK' },
    { name: 'Grace Hopper', team: 'Compilers', country: 'US' },
    { name: 'Alan Turing', team: 'Research', country: 'UK' },
  ];
}
