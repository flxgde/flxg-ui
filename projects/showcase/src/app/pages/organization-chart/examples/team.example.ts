import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { FxTreeNode } from '@flxgde/ui';
import { FxAvatar } from '@flxgde/ui/avatar';
import { FX_ORGANIZATION_CHART } from '@flxgde/ui/organization-chart';

interface Person {
  name: string;
  role: string;
  initials: string;
}

@Component({
  selector: 'sc-organization-chart-team-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FX_ORGANIZATION_CHART, FxAvatar],
  template: `
    <div class="flex w-full min-w-0 flex-col gap-3">
      <fx-organization-chart
        aria-label="Team"
        collapsible
        selectionMode="single"
        [value]="team"
        [(selection)]="selection"
        [(expandedKeys)]="expanded"
      >
        <ng-template fxTreeNode let-node>
          <div class="flex items-center gap-2">
            <fx-avatar shape="circle" [label]="node.data.initials" />
            <div class="flex flex-col items-start">
              <span class="font-medium">{{ node.data.name }}</span>
              <span class="text-xs text-fx-fg-muted">{{ node.data.role }}</span>
            </div>
          </div>
        </ng-template>
      </fx-organization-chart>
      <p class="m-0 text-sm text-fx-fg-muted">Selected: {{ selectedName() }}</p>
    </div>
  `,
})
export class OrganizationChartTeamExample {
  protected readonly selection = signal<FxTreeNode<Person> | null | undefined>(null);
  protected readonly expanded = signal<Record<string, boolean>>({ design: false });
  protected readonly selectedName = computed(() => this.selection()?.data?.name ?? 'none');

  protected readonly team: FxTreeNode<Person>[] = [
    {
      key: 'ceo',
      data: { name: 'Ada Lovelace', role: 'CEO', initials: 'AL' },
      children: [
        {
          key: 'eng',
          data: { name: 'Grace Hopper', role: 'Engineering', initials: 'GH' },
          children: [
            { key: 'web', data: { name: 'Linus Torvalds', role: 'Web', initials: 'LT' } },
            { key: 'api', data: { name: 'Margaret Hamilton', role: 'API', initials: 'MH' } },
          ],
        },
        {
          key: 'design',
          data: { name: 'Dieter Rams', role: 'Design', initials: 'DR' },
          children: [{ key: 'ux', data: { name: 'Susan Kare', role: 'UX', initials: 'SK' } }],
        },
        { key: 'ops', data: { name: 'Ken Thompson', role: 'Operations', initials: 'KT' } },
      ],
    },
  ];
}
