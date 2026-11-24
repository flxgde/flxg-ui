import { ApiRow, ScCode } from '../../shared';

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
} satisfies Record<string, ScCode>;

export const TABLE_API: ApiRow[] = [
  { name: 'value', type: 'readonly T[]', default: '[]', description: 'The rows.' },
  {
    name: 'columns',
    type: 'FxTableColumn<T>[]',
    default: '[]',
    description:
      'Column definitions: `field` (dotted path, unique key), `header`, `width`, `align`, `sortable`.',
  },
  {
    name: 'loading',
    type: 'boolean',
    default: 'false',
    description:
      'Skeleton rows while there are no rows yet, otherwise dimmed rows. Sets `aria-busy`.',
  },
  { name: 'loadingRows', type: 'number', default: '5', description: 'Number of skeleton rows.' },
  {
    name: 'emptyMessage',
    type: 'string',
    default: 'labels.noRecords',
    description: 'Text of the empty state.',
  },
  { name: 'label', type: 'string', description: 'Accessible name (`aria-label`) of the table.' },
  {
    name: 'state',
    type: 'FxTableState',
    description:
      'Two-way state. Sort: `sortField` + `sortOrder` (1 / -1) in `single` mode, `multiSort` (`{ field, order }[]`) in `multiple` mode.',
  },
  {
    name: 'sortMode',
    type: "'single' | 'multiple'",
    default: "'single'",
    description:
      'Multiple: ctrl / meta click adds columns, a plain click sorts by that column only.',
  },
  {
    name: 'emptyLast',
    type: 'boolean',
    default: 'false',
    description:
      'Sorts empty values (null, undefined, NaN) last in both directions. Default like PrimeNG: first when ascending.',
  },
  {
    name: 'removableSort',
    type: 'boolean',
    default: 'false',
    description: 'A third click on a sorted column removes the sort.',
  },
  {
    name: 'customSort',
    type: 'FxTableCustomSort<T>',
    description:
      'Replaces the built-in comparison: `(rows, sort) => rows`. Called only while a sort is active; must not mutate `rows`.',
  },
  {
    name: 'ng-template[fxCell]',
    type: 'FxTableCell',
    description:
      'Custom cell of the column named by `fxCell="field"`. Context: `$implicit` = row, `value`, `column`.',
  },
  {
    name: '--fx-table-*',
    type: 'CSS',
    description: '`font-size`, `cell-padding-x`, `cell-padding-y`, `header-bg`.',
  },
];
