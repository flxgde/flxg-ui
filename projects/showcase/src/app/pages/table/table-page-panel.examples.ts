import { ScCode } from '../../shared';

export const TABLE_PANEL_CODE = {
  panel: {
    html: `<!-- filterDisplay="panel": no funnels, a "Filters" button opens one panel over the left edge of the table -->
<fx-table [value]="members" [columns]="columns" [(state)]="state" [(filterPanelOpen)]="open" filterDisplay="panel" [rows]="4">
  <ng-template fxFilter="team" let-selected let-filter="filter">
    <!-- the custom filter renders inside the panel; filter(value) applies it live -->
  </ng-template>
</fx-table>

<!-- own placement of the button, or open it from code -->
<ng-template fxTableCaption><fx-table-filter-toggle /></ng-template>
<button (click)="dt.openFilters()">Filters</button>`,
    ts: `protected readonly columns: FxTableColumn<Member>[] = [
  { field: 'name', header: 'Name', sortable: true, filter: 'text' },
  { field: 'team', header: 'Team', filter: 'custom', matchMode: 'in' },
  { field: 'active', header: 'Active', filter: 'boolean' },
];
// Filters apply live, the panel is not modal and outside clicks keep it open. Escape closes it.
// Size: --fx-filter-panel-width (default 20rem), --fx-filter-panel-min-height (default 22rem).
protected readonly open = signal(false);`,
  },
} satisfies Record<string, ScCode>;
