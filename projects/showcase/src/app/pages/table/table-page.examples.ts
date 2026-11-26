import { ScCode } from '../../shared';
import { TABLE_SCROLL_CODE } from './table-page-scroll.examples';

export const TABLE_CODE = {
  basic: {
    html: `<fx-table [value]="users" [columns]="columns" label="Users" />`,
    ts: `import { FxTable, FxTableColumn } from '@flxg/ui/table';

interface User {
  name: string;
  email: string;
  address: { city: string };
}

@Component({ imports: [FxTable], templateUrl: './users.html' })
export class Users {
  protected readonly users: User[] = [
    { name: 'Ada Lovelace', email: 'ada@example.com', address: { city: 'London' } },
  ];
  protected readonly columns: FxTableColumn<User>[] = [
    { field: 'name', header: 'Name' },
    { field: 'email', header: 'Email' },
    { field: 'address.city', header: 'City', align: 'end' },
  ];
}`,
  },
  sort: {
    html: `<fx-table [value]="users" [columns]="columns" [(state)]="state" />`,
    ts: `protected readonly columns: FxTableColumn<User>[] = [
  { field: 'name', header: 'Name', sortable: true },
  { field: 'age', header: 'Age', sortable: true, align: 'end' },
];
// Optional initial sort; the table writes the user's choice back.
protected readonly state = signal<FxTableState | undefined>({ sortField: 'name', sortOrder: 1 });`,
  },
  multi: {
    html: `<fx-table [value]="users" [columns]="columns" [(state)]="state" sortMode="multiple" removableSort />`,
    ts: `// sortMode="multiple" stores the sort in \`multiSort\` (PrimeNG: multiSortMeta), highest priority first.
protected readonly state = signal<FxTableState | undefined>({
  multiSort: [
    { field: 'role', order: 1 },
    { field: 'name', order: -1 },
  ],
});

// Replace the built-in comparison, e.g. to sort roles by rank. Do not mutate \`rows\`.
protected readonly customSort: FxTableCustomSort<User> = (rows, sort) =>
  [...rows].sort((a, b) => rank(a.role) - rank(b.role));`,
  },
  paginator: {
    html: `<fx-table
  [value]="users"
  [columns]="columns"
  [(state)]="state"
  [(rows)]="rows"
  [rowsPerPageOptions]="[5, 10, 20]"
/>`,
    ts: `// Setting \`rows\` shows the paginator. [(rows)] and state.rows describe the page size, state.first the first row.
protected readonly rows = signal<number | undefined>(5);
protected readonly state = signal<FxTableState | undefined>(undefined);

// Report placeholders: {first} {last} {totalRecords} {currentPage} {totalPages} {rows}`,
  },
  filter: {
    html: `<input fxInput #search placeholder="Search" (input)="dt.filterGlobal(search.value)" />
<fx-table #dt [value]="members" [columns]="columns" [(state)]="state" [rows]="4">
</fx-table>
<!-- filter: 'custom' columns add <ng-template fxFilter="field" let-value let-filter="filter"> (see the API) -->

<!-- template mode: <fx-table-filter field="joined" type="date" matchMode="dateAfter" header="Joined" /> -->`,
    ts: `protected readonly columns: FxTableColumn<Member>[] = [
  { field: 'name', header: 'Name', filter: 'text' },                       // contains, case-insensitive
  { field: 'active', header: 'Active', filter: 'boolean' },                 // equals; yes / no / neither
  { field: 'team', header: 'Team', filter: 'options', filterOptions: ['Core', 'Compilers', 'Kernel'] },
  // options: checkbox list, value = array of checked option values, matchMode defaults to in, [] = no filter.
  // Objects work like in the select: optionLabel, optionValue, dataKey. From 8 options on there is a search field.
  { field: 'country', header: 'Country', filter: 'options', filterOptions: countries, optionLabel: 'name', optionValue: 'code' },
  // date: a datepicker, compared by day; cells may be Date, ISO string or timestamp.
  // matchMode: dateIs (default), dateBefore, dateAfter or between (range picker, value { start, end }, open end allowed).
  { field: 'joined', header: 'Joined', filter: 'date', matchMode: 'between' },
];
// Filters are part of the state: { filters: { name: 'ad', active: true }, globalFilter: 'core' }.
// equals / in compare deeply; for object cells set dataKey on the column to compare by id.
protected readonly state = signal<FxTableState | undefined>(undefined);`,
  },
  selection: {
    html: `<fx-table
  [value]="members"
  [columns]="columns"
  [(selection)]="selection"
  selectionMode="multiple"
  dataKey="id"
/>

<!-- single: the selection is a row or null; click the selected row again to deselect -->
<fx-table [value]="members" [columns]="columns" [(selection)]="selected" selectionMode="single" dataKey="id" />`,
    ts: `// A column with type 'selection' renders the row checkboxes (and select-all in the header in multiple mode).
// \`field\` is only the unique key of that column.
protected readonly columns: FxTableColumn<Member>[] = [
  { field: 'pick', type: 'selection' },
  { field: 'name', header: 'Name', sortable: true, filter: 'text' },
];
protected readonly selection = signal<Member[]>([]);
protected readonly selected = signal<Member | null>(null);

// Select-all covers the whole filtered result on all pages; unchecking it removes just those rows.
// Add selectOnRowClick="false" for checkbox-only selection.`,
  },
  expansion: {
    html: `<fx-table [value]="members" [columns]="columns" [(expandedRowKeys)]="expanded" dataKey="id">
  <ng-template fxRowExpansion let-member>
    {{ member.name }} joined the {{ member.team }} team.
  </ng-template>
</fx-table>`,
    ts: `// The column renders the toggle button; \`field\` is only its unique key.
protected readonly columns: FxTableColumn<Member>[] = [
  { field: 'toggle', type: 'expansion' },
  { field: 'name', header: 'Name', sortable: true },
];
// Keyed by the dataKey value, e.g. { '2': true } expands the member with id 2. Expand rows from code by
// setting the signal; the keys survive sorting, filtering, paging and re-fetched data.
protected readonly expanded = signal<Record<string, boolean>>({});`,
  },
  cell: {
    html: `<fx-table [value]="users" [columns]="columns">
  <ng-template fxCell="role" let-user>
    <fx-tag [severity]="user.role === 'Admin' ? 'info' : 'secondary'">{{ user.role }}</fx-tag>
  </ng-template>
</fx-table>`,
  },
  loading: {
    html: `<fx-table [value]="users()" [columns]="columns" [loading]="loading()" [loadingRows]="3" />`,
  },
  empty: {
    html: `<fx-table [value]="[]" [columns]="columns" />
<fx-table [value]="[]" [columns]="columns" emptyMessage="No users yet" />`,
  },
  ...TABLE_SCROLL_CODE,
} satisfies Record<string, ScCode>;
