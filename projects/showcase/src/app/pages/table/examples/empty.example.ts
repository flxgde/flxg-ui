import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxTable, FxTableColumn } from '@flxgde/ui/table';

interface User {
  name: string;
  email: string;
}

@Component({
  selector: 'sc-table-empty-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxTable],
  template: `
    <div class="flex w-full flex-col gap-3">
      <fx-table [value]="[]" [columns]="columns" />
      <fx-table [value]="[]" [columns]="columns" emptyMessage="No users yet" />
    </div>
  `,
})
export class TableEmptyExample {
  protected readonly columns: FxTableColumn<User>[] = [
    { field: 'name', header: 'Name' },
    { field: 'email', header: 'Email' },
  ];
}
