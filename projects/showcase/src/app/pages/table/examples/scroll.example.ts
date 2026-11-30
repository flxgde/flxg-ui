import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxTable, FxTableColumn } from '@flxgde/ui/table';

interface Member {
  id: number;
  name: string;
  team: string;
  country: string;
}

@Component({
  selector: 'sc-table-scroll-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxTable],
  template: `
    <fx-table
      class="w-full"
      [value]="members"
      [columns]="columns"
      scrollHeight="240px"
      label="Members"
    />
  `,
})
export class TableScrollExample {
  protected readonly members: Member[] = Array.from({ length: 30 }, (_, i) => ({
    id: i + 1,
    name: `Member ${i + 1}`,
    team: ['Core', 'Compilers', 'Kernel'][i % 3],
    country: ['UK', 'US', 'FI'][i % 3],
  }));
  protected readonly columns: FxTableColumn<Member>[] = [
    { field: 'id', header: 'Id', sortable: true, align: 'end', width: '5rem' },
    { field: 'name', header: 'Name', sortable: true, filter: 'text' },
    { field: 'team', header: 'Team', sortable: true },
    { field: 'country', header: 'Country' },
  ];
}
