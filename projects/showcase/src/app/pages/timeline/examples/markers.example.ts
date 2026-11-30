import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxAvatar } from '@flxgde/ui/avatar';
import { FX_TIMELINE } from '@flxgde/ui/timeline';

@Component({
  selector: 'sc-timeline-markers-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FX_TIMELINE, FxAvatar],
  template: `
    <fx-timeline aria-label="Recent activity" align="alternate" [value]="events">
      <ng-template fxTimelineMarker let-event>
        <fx-avatar shape="circle" class="border border-fx-border-strong" [label]="event.initials" />
      </ng-template>
      <ng-template fxTimelineOpposite let-event>
        <span class="text-sm text-fx-fg-muted">{{ event.time }}</span>
      </ng-template>
      <ng-template fxTimelineContent let-event>
        <span class="font-medium">{{ event.name }}</span> {{ event.action }}
      </ng-template>
    </fx-timeline>
  `,
})
export class TimelineMarkersExample {
  protected readonly events = [
    { initials: 'SC', name: 'Sarah Chen', action: 'pushed 3 commits', time: '2 minutes ago' },
    {
      initials: 'AK',
      name: 'Alex Kumar',
      action: 'opened pull request #142',
      time: '15 minutes ago',
    },
    { initials: 'MJ', name: 'Maya Johnson', action: 'commented on issue #89', time: '1 hour ago' },
  ];
}
