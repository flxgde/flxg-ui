import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxTag } from '@flxg/ui/tag';
import { FxTable, FxTableCell, FxTableColumn, FxTableState } from '@flxg/ui/table';
import { COUNTRIES, MEMBERS, Member, TEAMS } from './table-page.columns';

/** The filter panel demo: `filterDisplay="panel"` with text, boolean and two built-in options filters. */
@Component({
  selector: 'sc-table-filter-panel-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxTable, FxTableCell, FxTag],
  host: { class: 'block w-full' },
  templateUrl: './table-filter-panel-demo.html',
})
export class TableFilterPanelDemo {
  protected readonly members = MEMBERS;
  protected readonly columns: FxTableColumn<Member>[] = [
    { field: 'name', header: 'Name', sortable: true, filter: 'text' },
    { field: 'team', header: 'Team', filter: 'options', filterOptions: TEAMS },
    {
      field: 'country',
      header: 'Country',
      filter: 'options',
      filterOptions: COUNTRIES,
      optionLabel: 'name',
      optionValue: 'code',
    },
    { field: 'active', header: 'Active', filter: 'boolean' },
    { field: 'joined', header: 'Joined' },
  ];
  protected readonly state = signal<FxTableState | undefined>(undefined);
  protected readonly open = signal(false);
}
