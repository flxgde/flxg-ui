import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxTable, FxTableColumn, FxTableLazyLoadEvent, FxTableState } from '@flxg/ui/table';
import { MEMBERS, Member } from './table-page.columns';

const ALL: Member[] = Array.from({ length: 120 }, (_, i) => ({
  ...MEMBERS[i % MEMBERS.length],
  id: i + 1,
  name: `${MEMBERS[i % MEMBERS.length].name} ${i + 1}`,
}));

/** The lazy demo: a fake server filters, sorts and pages `ALL` after a short delay. */
@Component({
  selector: 'sc-table-lazy-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxTable],
  host: { class: 'block w-full' },
  templateUrl: './table-lazy-demo.html',
})
export class TableLazyDemo {
  protected readonly columns: FxTableColumn<Member>[] = [
    { field: 'id', header: 'Id', sortable: true, align: 'end' },
    { field: 'name', header: 'Name', sortable: true, filter: 'text' },
    { field: 'team', header: 'Team', sortable: true },
  ];
  protected readonly rows = signal<Member[]>([]);
  protected readonly total = signal(0);
  protected readonly loading = signal(false);
  protected readonly state = signal<FxTableState | undefined>(undefined);
  private request = 0;

  protected load(event: FxTableLazyLoadEvent): void {
    const id = ++this.request;
    this.loading.set(true);
    setTimeout(() => {
      if (id !== this.request) return; // a newer request replaced this one
      const result = fakeServer(event);
      this.rows.set(result.rows);
      this.total.set(result.total);
      this.loading.set(false);
    }, 400);
  }
}

function fakeServer(event: FxTableLazyLoadEvent): { rows: Member[]; total: number } {
  const text = String(event.filters?.['name'] ?? '').toLowerCase();
  let rows = ALL.filter((row) => row.name.toLowerCase().includes(text));
  const { sortField, sortOrder } = event;
  if (sortField && sortOrder) {
    const key = sortField as keyof Member;
    rows = [...rows].sort((a, b) => (a[key] > b[key] ? 1 : a[key] < b[key] ? -1 : 0) * sortOrder);
  }
  return {
    rows: rows.slice(event.first, event.first + (event.rows ?? rows.length)),
    total: rows.length,
  };
}
