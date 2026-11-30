import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FX_TIMELINE } from '@flxgde/ui/timeline';

@Component({
  selector: 'sc-timeline-alignment-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FX_TIMELINE],
  template: `
    <div class="flex flex-wrap gap-12">
      @for (align of aligns; track align) {
        <div class="w-full md:w-72">
          <p class="mb-3 text-sm font-medium">align="{{ align }}"</p>
          <fx-timeline [aria-label]="'Order status, ' + align" [value]="events" [align]="align">
            <ng-template fxTimelineContent let-event>{{ event }}</ng-template>
          </fx-timeline>
        </div>
      }
    </div>
  `,
})
export class TimelineAlignmentExample {
  protected readonly aligns = ['left', 'right', 'alternate'] as const;
  protected readonly events = ['Ordered', 'Processing', 'Shipped', 'Delivered'];
}
