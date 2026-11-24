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
      'Column definitions: `field` (dotted path, unique key), `header`, `width`, `align`.',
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
