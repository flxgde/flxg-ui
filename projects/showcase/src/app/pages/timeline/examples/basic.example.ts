import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FX_TIMELINE } from '@flxgde/ui/timeline';

@Component({
  selector: 'sc-timeline-basic-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FX_TIMELINE],
  template: `
    <fx-timeline aria-label="Order status" [value]="events">
      <ng-template fxTimelineContent let-event>{{ event.status }}</ng-template>
    </fx-timeline>
  `,
})
export class TimelineBasicExample {
  protected readonly events = [
    { status: 'Ordered' },
    { status: 'Processing' },
    { status: 'Shipped' },
    { status: 'Delivered' },
  ];
}
