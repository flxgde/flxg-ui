import { ChangeDetectionStrategy, Component, booleanAttribute, input } from '@angular/core';
import { FxTable, FxTableColumn } from '@flxg/ui/table';
import { MEMBERS, Member } from './table-page.columns';

function generate(count: number): Member[] {
  return Array.from({ length: count }, (_, i) => ({
    ...MEMBERS[i % MEMBERS.length],
    id: i + 1,
    name: `${MEMBERS[i % MEMBERS.length].name} ${i + 1}`,
  }));
}

/** The scrolling demos: a table with a fixed height and sticky header, and 10 000 rows with virtual scroll. */
@Component({
  selector: 'sc-table-scroll-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxTable],
  host: { class: 'flex w-full flex-col gap-3' },
  template: `
    @if (virtual()) {
      <fx-table
        [value]="all"
        [columns]="columns"
        scrollHeight="360px"
        virtualScroll
        label="10 000 members"
      />
    } @else {
      <fx-table [value]="few" [columns]="columns" scrollHeight="240px" label="Members" />
    }
  `,
})
export class TableScrollDemo {
  readonly virtual = input(false, { transform: booleanAttribute });
  protected readonly few = generate(30);
  protected readonly all = generate(10_000);
  protected readonly columns: FxTableColumn<Member>[] = [
    { field: 'id', header: 'Id', sortable: true, align: 'end', width: '5rem' },
    { field: 'name', header: 'Name', sortable: true, filter: 'text' },
    { field: 'team', header: 'Team', sortable: true },
    { field: 'country', header: 'Country' },
  ];
}
