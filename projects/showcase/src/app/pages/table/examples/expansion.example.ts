import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxButton } from '@flxgde/ui/button';
import { FxRowExpansion, FxTable, FxTableColumn } from '@flxgde/ui/table';

interface Member {
  id: number;
  name: string;
  team: string;
  country: string;
  active: boolean;
  joined: string;
}

@Component({
  selector: 'sc-table-expansion-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxTable, FxRowExpansion, FxButton, JsonPipe],
  template: `
    <div class="flex w-full flex-col gap-2">
      <fx-table
        [value]="members"
        [columns]="columns"
        [(expandedRowKeys)]="expandedKeys"
        [rows]="3"
        dataKey="id"
        label="Members with details"
      >
        <ng-template fxRowExpansion let-member>
          <div class="flex items-center gap-3">
            <p class="m-0 text-sm">
              {{ member.name }} joined the {{ member.team }} team on {{ member.joined }}.
            </p>
            <button
              fxButton
              variant="outlined"
              size="sm"
              (click)="lastAction.set('message ' + member.id)"
            >
              Message
            </button>
          </div>
        </ng-template>
      </fx-table>
      <code class="text-xs text-fx-fg-muted"
        >{{ expandedKeys() | json }}, last action: {{ lastAction() }}</code
      >
    </div>
  `,
})
export class TableExpansionExample {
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
  // The column renders the toggle button; `field` is only its unique key.
  protected readonly columns: FxTableColumn<Member>[] = [
    { field: 'toggle', type: 'expansion' },
    { field: 'name', header: 'Name', sortable: true },
    { field: 'team', header: 'Team', sortable: true },
  ];
  // Keyed by the dataKey value, e.g. { '2': true } expands the member with id 2.
  protected readonly expandedKeys = signal<Record<string, boolean>>({ '2': true });
  protected readonly lastAction = signal('none');
}
