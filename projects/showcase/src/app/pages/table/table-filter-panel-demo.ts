import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxTag } from '@flxg/ui/tag';
import {
  FxTable,
  FxTableCell,
  FxTableColumn,
  FxTableFilterTemplate,
  FxTableState,
} from '@flxg/ui/table';
import { MEMBERS, Member } from './table-page.columns';

/** The filter panel demo: `filterDisplay="panel"` with a text, a boolean and a custom checkbox filter. */
@Component({
  selector: 'sc-table-filter-panel-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxTable, FxTableCell, FxTableFilterTemplate, FxTag],
  host: { class: 'block w-full' },
  templateUrl: './table-filter-panel-demo.html',
})
export class TableFilterPanelDemo {
  protected readonly members = MEMBERS;
  protected readonly teams = ['Core', 'Compilers', 'Kernel'];
  protected readonly columns: FxTableColumn<Member>[] = [
    { field: 'name', header: 'Name', sortable: true, filter: 'text' },
    { field: 'team', header: 'Team', filter: 'custom', matchMode: 'in' },
    { field: 'active', header: 'Active', filter: 'boolean' },
    { field: 'joined', header: 'Joined' },
  ];
  protected readonly state = signal<FxTableState | undefined>(undefined);
  protected readonly open = signal(false);

  protected toggleTeam(team: string, selected: unknown, filter: (value: unknown) => void): void {
    const current = Array.isArray(selected) ? (selected as string[]) : [];
    filter(current.includes(team) ? current.filter((t) => t !== team) : [...current, team]);
  }

  protected isTeamSelected(team: string, selected: unknown): boolean {
    return Array.isArray(selected) && selected.includes(team);
  }
}
