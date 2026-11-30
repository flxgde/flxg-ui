import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FX_TIMELINE } from '@flxgde/ui/timeline';

@Component({
  selector: 'sc-timeline-horizontal-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FX_TIMELINE],
  template: `
    <div class="flex w-full min-w-0 flex-col gap-8">
      @for (align of aligns; track align) {
        <fx-timeline
          layout="horizontal"
          [aria-label]="'Roadmap, ' + align"
          [align]="align"
          [value]="events"
        >
          <ng-template fxTimelineOpposite let-event>
            <span class="text-sm text-fx-fg-muted">{{ event.year }}</span>
          </ng-template>
          <ng-template fxTimelineContent let-event>{{ event.title }}</ng-template>
        </fx-timeline>
      }
    </div>
  `,
})
export class TimelineHorizontalExample {
  protected readonly aligns = ['top', 'bottom'] as const;
  protected readonly events = [
    { year: '2024', title: 'Prototype' },
    { year: '2025', title: 'Beta' },
    { year: '2026', title: 'Release' },
    { year: '2027', title: 'Scale' },
  ];
}
