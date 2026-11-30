import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxButton } from '@flxgde/ui/button';
import { FxToggle } from '@flxgde/ui/toggle';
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
  selector: 'sc-table-selection-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxTable, FxTableCell, FxButton, FxToggle],
  template: `
    <div class="flex w-full flex-col gap-4">
      <div class="flex flex-col gap-2">
        <fx-table
          [value]="members"
          [columns]="selectionColumns"
          [(selection)]="multiSelection"
          [(state)]="state"
          [rows]="4"
          selectionMode="multiple"
          dataKey="id"
          label="Members (multiple selection)"
        >
          <ng-template fxCell="actions" let-member>
            <div class="flex items-center gap-3">
              <button
                fxButton
                variant="outlined"
                size="sm"
                (click)="lastAction.set('details ' + member.id)"
              >
                Details
              </button>
              <fx-toggle
                [aria-label]="'Watch ' + member.name"
                [value]="!!watched()[member.id]"
                (valueChange)="setWatched(member.id, $event)"
              />
            </div>
          </ng-template>
        </fx-table>
        <code class="text-xs text-fx-fg-muted"
          >{{ multiSelection().length }} selected, last action: {{ lastAction() }}</code
        >
      </div>
      <div class="flex flex-col gap-2">
        <fx-table
          [value]="members"
          [columns]="memberColumns"
          [(selection)]="singleSelection"
          selectionMode="single"
          dataKey="id"
          label="Members (single selection)"
        />
        <code class="text-xs text-fx-fg-muted">{{ singleSelection()?.name ?? 'none' }}</code>
      </div>
    </div>
  `,
})
export class TableSelectionExample {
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
  // A column with type 'selection' renders the row checkboxes (and select-all in multiple mode).
  protected readonly selectionColumns: FxTableColumn<Member>[] = [
    { field: 'pick', type: 'selection' },
    { field: 'name', header: 'Name', sortable: true, filter: 'text' },
    { field: 'team', header: 'Team', sortable: true },
    { field: 'actions', header: 'Actions' },
  ];
  protected readonly memberColumns: FxTableColumn<Member>[] = [
    { field: 'name', header: 'Name' },
    { field: 'team', header: 'Team' },
  ];
  protected readonly multiSelection = signal<Member[]>([]);
  protected readonly singleSelection = signal<Member | null>(null);
  protected readonly state = signal<FxTableState | undefined>(undefined);
  protected readonly lastAction = signal('none');
  protected readonly watched = signal<Record<number, boolean>>({});

  protected setWatched(id: number, value: boolean): void {
    this.watched.update((current) => ({ ...current, [id]: value }));
    this.lastAction.set(`watch ${id}: ${value}`);
  }
}
