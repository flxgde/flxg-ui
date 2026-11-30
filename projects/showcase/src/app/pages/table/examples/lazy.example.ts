import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxTable, FxTableColumn, FxTableLazyLoadEvent, FxTableState } from '@flxgde/ui/table';

interface Member {
  id: number;
  name: string;
  team: string;
}

const TEAMS = ['Core', 'Compilers', 'Kernel'];
const NAMES = ['Ada Lovelace', 'Alan Turing', 'Grace Hopper', 'Linus Torvalds', 'Dennis Ritchie'];
const ALL: Member[] = Array.from({ length: 120 }, (_, i) => ({
  id: i + 1,
  name: `${NAMES[i % NAMES.length]} ${i + 1}`,
  team: TEAMS[i % TEAMS.length],
}));

/** A fake server: filters, sorts and pages `ALL`. */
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

@Component({
  selector: 'sc-table-lazy-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxTable],
  template: `
    <fx-table
      class="w-full"
      [value]="rows()"
      [columns]="columns"
      [(state)]="state"
      [rows]="10"
      [totalRecords]="total()"
      [loading]="loading()"
      lazy
      stateStorage="session"
      stateKey="showcase-table-lazy"
      (lazyLoad)="load($event)"
      label="Members from a fake server"
    />
  `,
})
export class TableLazyExample {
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
