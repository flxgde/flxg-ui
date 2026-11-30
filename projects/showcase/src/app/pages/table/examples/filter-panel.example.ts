import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxTag } from '@flxgde/ui/tag';
import { FxTable, FxTableCell, FxTableColumn, FxTableState } from '@flxgde/ui/table';

interface Member {
  id: number;
  name: string;
  team: string;
  country: string;
  active: boolean;
  joined: string;
}

@Component({
  selector: 'sc-table-filter-panel-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxTable, FxTableCell, FxTag],
  template: `
    <fx-table
      class="w-full"
      [value]="members"
      [columns]="columns"
      [(state)]="state"
      [(filterPanelOpen)]="open"
      filterDisplay="panel"
      [rows]="4"
      label="Members"
    >
      <ng-template fxCell="active" let-row>
        <fx-tag [severity]="row.active ? 'success' : 'secondary'">{{
          row.active ? 'Yes' : 'No'
        }}</fx-tag>
      </ng-template>
    </fx-table>
  `,
})
export class TableFilterPanelExample {
  protected readonly members: Member[] = [
    {
      id: 1,
      name: 'Ada Lovelace',
      country: 'UK',
      team: 'Core',
      active: true,
      joined: '2024-02-01',
    },
    {
      id: 2,
      name: 'Alan Turing',
      country: 'UK',
      team: 'Core',
      active: false,
      joined: '2023-06-15',
    },
    {
      id: 3,
      name: 'Grace Hopper',
      country: 'US',
      team: 'Compilers',
      active: true,
      joined: '2024-09-30',
    },
    {
      id: 4,
      name: 'Linus Torvalds',
      country: 'FI',
      team: 'Kernel',
      active: true,
      joined: '2022-11-20',
    },
    {
      id: 5,
      name: 'Margaret Hamilton',
      country: 'US',
      team: 'Compilers',
      active: false,
      joined: '2025-01-08',
    },
    {
      id: 6,
      name: 'Dennis Ritchie',
      country: 'US',
      team: 'Kernel',
      active: true,
      joined: '2023-03-03',
    },
  ];
  // More than 7 options: the options filter adds a search field.
  private readonly countries = [
    { code: 'UK', name: 'United Kingdom' },
    { code: 'US', name: 'United States' },
    { code: 'FI', name: 'Finland' },
    { code: 'DE', name: 'Germany' },
    { code: 'FR', name: 'France' },
    { code: 'IT', name: 'Italy' },
    { code: 'ES', name: 'Spain' },
    { code: 'NL', name: 'Netherlands' },
    { code: 'SE', name: 'Sweden' },
    { code: 'JP', name: 'Japan' },
  ];
  protected readonly columns: FxTableColumn<Member>[] = [
    { field: 'name', header: 'Name', sortable: true, filter: 'text' },
    {
      field: 'team',
      header: 'Team',
      filter: 'options',
      filterOptions: ['Core', 'Compilers', 'Kernel'],
    },
    {
      field: 'country',
      header: 'Country',
      filter: 'options',
      filterOptions: this.countries,
      optionLabel: 'name',
      optionValue: 'code',
    },
    { field: 'active', header: 'Active', filter: 'boolean' },
    { field: 'joined', header: 'Joined' },
  ];
  protected readonly state = signal<FxTableState | undefined>(undefined);
  protected readonly open = signal(false);
}
