import { ScCode } from '../../shared';

export const TABLE_TEMPLATE_CODE = {
  template: {
    html: `<fx-table #dt [value]="members" [(selection)]="selection" [(expandedRowKeys)]="expanded" [rows]="4" selectionMode="multiple" dataKey="id">
  <ng-template fxTableCaption>
    <input fxInput #search (input)="dt.filterGlobal(search.value)" aria-label="Search" />
  </ng-template>
  <ng-template fxTableColgroup>
    <colgroup><col style="width: 3rem" /><col /><col style="width: 10rem" /><col style="width: 3rem" /></colgroup>
  </ng-template>
  <ng-template fxTableHeader>
    <tr>
      <th><fx-table-header-checkbox /></th>
      <th fxSortable="name">Name <fx-table-sort-icon /> <fx-table-filter field="name" header="Name" /></th>
      <th fxSortable="team">Team <fx-table-sort-icon /></th>
      <th></th>
    </tr>
  </ng-template>
  <ng-template fxTableRow let-member let-expanded="expanded">
    <tr [fxSelectableRow]="member">
      <td><fx-table-checkbox [row]="member" /></td>
      <td>{{ member.name }}</td>
      <td>{{ member.team }}</td>
      <td><button type="button" [fxRowToggler]="member" aria-label="Details">{{ expanded ? '-' : '+' }}</button></td>
    </tr>
  </ng-template>
  <ng-template fxRowExpansion let-member>Joined on {{ member.joined }}.</ng-template>
  <ng-template fxTableEmpty><p>No members match your search.</p></ng-template>
</fx-table>`,
    ts: `// Row context of fxTableRow: $implicit (row), index (within the page), selected, expanded, columns.
// Template mode starts as soon as an fxTableRow template exists; [columns] is not needed.
protected readonly selection = signal<Member[]>([]);
protected readonly expanded = signal<Record<string, boolean>>({});`,
  },
} satisfies Record<string, ScCode>;
