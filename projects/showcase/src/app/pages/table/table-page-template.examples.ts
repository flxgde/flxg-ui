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
      <th fxSortable="team">
        Team <fx-table-sort-icon />
        <!-- checkbox list; the filter value is an array of option values, matchMode defaults to in -->
        <fx-table-filter field="team" type="options" [options]="teams" header="Team" />
      </th>
      <th></th>
    </tr>
  </ng-template>
  <ng-template fxTableRow let-member let-expanded="expanded">
    <tr [fxSelectableRow]="member">
      <td><fx-table-checkbox [row]="member" /></td>
      <td>{{ member.name }}</td>
      <td>{{ member.team }}</td>
      <td><button type="button" class="inline-flex size-8 cursor-pointer items-center justify-center rounded border-0 bg-transparent text-base font-semibold text-fx-fg hover:bg-fx-bg-muted focus-visible:outline-2 focus-visible:outline-(--fx-ring-color)" [fxRowToggler]="member" aria-label="Details">{{ expanded ? '-' : '+' }}</button></td>
    </tr>
  </ng-template>
  <ng-template fxRowExpansion let-member>Joined on {{ member.joined }}.</ng-template>
  <ng-template fxTableEmpty><p>No members match your search.</p></ng-template>
</fx-table>`,
    ts: `import { Component, signal } from '@angular/core';
import { FxInput } from '@flxg/ui/input';
import {
  FxRowExpansion,
  FxRowToggler,
  FxSelectableRow,
  FxSortable,
  FxTable,
  FxTableCaption,
  FxTableCheckbox,
  FxTableColgroup,
  FxTableEmpty,
  FxTableFilter,
  FxTableHeaderCheckbox,
  FxTableHeaderTemplate,
  FxTableRowTemplate,
  FxTableSortIcon,
} from '@flxg/ui/table';

interface Member {
  id: number;
  name: string;
  team: string;
  joined: string;
}

// Template mode starts as soon as an fxTableRow template exists; [columns] is not needed.
// Row context of fxTableRow: $implicit (row), index (within the page), selected, expanded, columns.
@Component({
  imports: [
    FxInput, FxTable, FxTableCaption, FxTableColgroup, FxTableHeaderTemplate, FxTableRowTemplate,
    FxTableEmpty, FxRowExpansion, FxSortable, FxTableSortIcon, FxTableFilter, FxSelectableRow,
    FxTableCheckbox, FxTableHeaderCheckbox, FxRowToggler,
  ],
  templateUrl: './members.html',
})
export class Members {
  protected readonly members: Member[] = [
    { id: 1, name: 'Ada Lovelace', team: 'Engine', joined: '1843-01-01' },
  ];
  protected readonly selection = signal<Member[]>([]);
  protected readonly expanded = signal<Record<string, boolean>>({});
}`,
  },
} satisfies Record<string, ScCode>;
