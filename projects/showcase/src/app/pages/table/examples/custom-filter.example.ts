import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { JsonPipe } from '@angular/common';
import { FxSelect } from '@flxgde/ui/select';
import { FxTable, FxTableColumn, FxTableFilterTemplate, FxTableState } from '@flxgde/ui/table';

interface Member {
  id: number;
  name: string;
  team: string;
  country: string;
  active: boolean;
  joined: string;
}

@Component({
  selector: 'sc-table-custom-filter-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxTable, FxTableFilterTemplate, FxSelect, JsonPipe],
  template: `
    <div class="flex w-full flex-col gap-2">
      <fx-table [value]="members" [columns]="columns" [(state)]="state" label="Members">
        <!-- Context: the current value, filter(value) to set it, close() to close the popover -->
        <ng-template fxFilter="country" let-value let-filter="filter">
          <fx-select
            [options]="countries"
            optionLabel="name"
            optionValue="code"
            [value]="value"
            showClear
            placeholder="Any country"
            aria-label="Country"
            (valueChange)="filter($event)"
          />
        </ng-template>
      </fx-table>
      <code class="text-xs text-fx-fg-muted">filters: {{ state()?.filters | json }}</code>
    </div>
  `,
})
export class TableCustomFilterExample {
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
  protected readonly countries = [
    { code: 'UK', name: 'United Kingdom' },
    { code: 'US', name: 'United States' },
    { code: 'FI', name: 'Finland' },
  ];
  // filter: 'custom' shows the funnel; the control comes from the fxFilter template.
  // The default matchMode is 'equals'; set matchMode or filterFn to change the matching.
  protected readonly columns: FxTableColumn<Member>[] = [
    { field: 'name', header: 'Name', sortable: true },
    { field: 'team', header: 'Team' },
    { field: 'country', header: 'Country', filter: 'custom' },
  ];
  protected readonly state = signal<FxTableState | undefined>(undefined);
}
