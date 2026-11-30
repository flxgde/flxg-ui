import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FX_TIMELINE } from '@flxgde/ui/timeline';

@Component({
  selector: 'sc-timeline-opposite-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FX_TIMELINE],
  template: `
    <fx-timeline aria-label="Order history" [value]="events">
      <ng-template fxTimelineOpposite let-event>
        <span class="text-sm text-fx-fg-muted">{{ event.date }}</span>
      </ng-template>
      <ng-template fxTimelineContent let-event>
        <div class="font-medium">{{ event.status }}</div>
        <div class="text-sm text-fx-fg-muted">{{ event.note }}</div>
      </ng-template>
    </fx-timeline>
  `,
})
export class TimelineOppositeExample {
  protected readonly events = [
    { status: 'Ordered', date: '15/10/2026 10:30', note: 'Payment received' },
    { status: 'Processing', date: '15/10/2026 14:00', note: 'Picked in the warehouse' },
    { status: 'Shipped', date: '15/10/2026 16:15', note: 'Handed to the carrier' },
    { status: 'Delivered', date: '16/10/2026 10:00', note: 'Left at the front door' },
  ];
}
