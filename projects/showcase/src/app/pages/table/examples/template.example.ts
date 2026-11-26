import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxInput } from '@flxg/ui/input';
import { FxTag } from '@flxg/ui/tag';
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
  FxTableState,
} from '@flxg/ui/table';

interface Member {
  id: number;
  name: string;
  team: string;
  joined: string;
  active: boolean;
}

// Template mode starts as soon as an fxTableRow template exists; [columns] is not needed.
@Component({
  selector: 'sc-table-template-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FxInput,
    FxTag,
    FxTable,
    FxTableCaption,
    FxTableColgroup,
    FxTableHeaderTemplate,
    FxTableRowTemplate,
    FxTableEmpty,
    FxRowExpansion,
    FxSortable,
    FxTableSortIcon,
    FxTableFilter,
    FxSelectableRow,
    FxTableCheckbox,
    FxTableHeaderCheckbox,
    FxRowToggler,
  ],
  template: `
    <div class="flex w-full flex-col gap-2">
      <fx-table
        #dt
        [value]="members"
        [(selection)]="selection"
        [(expandedRowKeys)]="expanded"
        [(state)]="state"
        [rows]="4"
        selectionMode="multiple"
        dataKey="id"
        label="Members"
      >
        <ng-template fxTableCaption>
          <input
            fxInput
            #search
            placeholder="Search"
            aria-label="Search members"
            (input)="dt.filterGlobal(search.value)"
          />
        </ng-template>
        <ng-template fxTableColgroup>
          <colgroup>
            <col style="width: 3rem" />
            <col />
            <col style="width: 10rem" />
            <col style="width: 7rem" />
            <col style="width: 3rem" />
          </colgroup>
        </ng-template>
        <ng-template fxTableHeader>
          <tr>
            <th><fx-table-header-checkbox /></th>
            <th fxSortable="name">
              Name <fx-table-sort-icon /> <fx-table-filter field="name" header="Name" />
            </th>
            <th fxSortable="team">
              Team <fx-table-sort-icon />
              <fx-table-filter field="team" type="options" [options]="teams" header="Team" />
            </th>
            <th>Active <fx-table-filter field="active" type="boolean" header="Active" /></th>
            <th></th>
          </tr>
        </ng-template>
        <ng-template fxTableRow let-member let-expanded="expanded">
          <tr [fxSelectableRow]="member">
            <td><fx-table-checkbox [row]="member" /></td>
            <td>{{ member.name }}</td>
            <td>{{ member.team }}</td>
            <td>
              <fx-tag [severity]="member.active ? 'success' : 'secondary'">{{
                member.active ? 'Yes' : 'No'
              }}</fx-tag>
            </td>
            <td>
              <button
                type="button"
                class="inline-flex size-8 cursor-pointer items-center justify-center rounded border-0 bg-transparent text-base font-semibold text-fx-fg hover:bg-fx-bg-muted focus-visible:outline-2 focus-visible:outline-(--fx-ring-color)"
                [fxRowToggler]="member"
                [attr.aria-label]="'Details of ' + member.name"
              >
                {{ expanded ? '−' : '+' }}
              </button>
            </td>
          </tr>
        </ng-template>
        <ng-template fxRowExpansion let-member>
          {{ member.name }} joined the {{ member.team }} team on {{ member.joined }}.
        </ng-template>
        <ng-template fxTableEmpty>
          <p class="m-0">No members match your search.</p>
        </ng-template>
      </fx-table>
      <code class="text-xs text-fx-fg-muted">{{ selection().length }} selected</code>
    </div>
  `,
})
export class TableTemplateExample {
  protected readonly members: Member[] = [
    { id: 1, name: 'Ada Lovelace', team: 'Core', active: true, joined: '2024-02-01' },
    { id: 2, name: 'Alan Turing', team: 'Core', active: false, joined: '2023-06-15' },
    { id: 3, name: 'Grace Hopper', team: 'Compilers', active: true, joined: '2024-09-30' },
    { id: 4, name: 'Linus Torvalds', team: 'Kernel', active: true, joined: '2022-11-20' },
    { id: 5, name: 'Margaret Hamilton', team: 'Compilers', active: false, joined: '2025-01-08' },
    { id: 6, name: 'Dennis Ritchie', team: 'Kernel', active: true, joined: '2023-03-03' },
  ];
  protected readonly teams = ['Core', 'Compilers', 'Kernel'];
  protected readonly selection = signal<Member[]>([]);
  protected readonly expanded = signal<Record<string, boolean>>({});
  protected readonly state = signal<FxTableState | undefined>(undefined);
}
