import { ScCode } from '../../shared';

export const TABLE_LAZY_CODE = {
  lazy: {
    html: `<fx-table
  [value]="rows()"
  [columns]="columns"
  [(state)]="state"
  [rows]="10"
  [totalRecords]="total()"
  [loading]="loading()"
  lazy
  (lazyLoad)="load($event)"
/>`,
    ts: `protected readonly rows = signal<User[]>([]);
protected readonly total = signal(0);
protected readonly loading = signal(false);
protected readonly state = signal<FxTableState | undefined>(undefined);

// Emitted on init and on every sort, filter, global filter or page change. { first, rows, sortField,
// sortOrder, multiSort, filters, globalFilter }. No debounce: debounce typing in your handler.
protected load(event: FxTableLazyLoadEvent): void {
  this.loading.set(true);
  this.api.users(event).subscribe((page) => {
    this.rows.set(page.rows);
    this.total.set(page.total);
    this.loading.set(false);
  });
}`,
  },
  storage: {
    html: `<!-- Sort, filter and page survive a reload; works with and without lazy -->
<fx-table [value]="users" [columns]="columns" [rows]="10" stateStorage="session" stateKey="users-table" />`,
  },
} satisfies Record<string, ScCode>;
