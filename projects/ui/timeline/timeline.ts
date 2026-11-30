import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, contentChild, input } from '@angular/core';
import { FxTimelineContent } from './timeline-content';
import { FxTimelineMarker } from './timeline-marker';
import { FxTimelineOpposite } from './timeline-opposite';
import { FxTimelineSide, timelineClasses } from './timeline.styles';
import { FxTimelineAlign, FxTimelineLayout } from './timeline.types';

/**
 * Timeline: a chain of events along a line (PrimeNG `p-timeline`). Each event renders `fxTimelineContent`
 * next to the line, optionally `fxTimelineOpposite` on the other side and `fxTimelineMarker` instead of the
 * default dot. Semantically an ordered list; the line and markers are decorative.
 *
 * ```html
 * <fx-timeline [value]="events" align="alternate">
 *   <ng-template fxTimelineOpposite let-event>{{ event.date }}</ng-template>
 *   <ng-template fxTimelineContent let-event>{{ event.status }}</ng-template>
 * </fx-timeline>
 * ```
 *
 * `align`: `left` / `top` (default) put the content after the line, `right` / `bottom` before it,
 * `alternate` switches per event. The names work in both layouts (a superset of PrimeNG, where `left` / `right`
 * are vertical only and `top` / `bottom` horizontal only). A `fxTimelineOpposite` template or
 * `alternate` keeps the line centered; otherwise the line sits at the edge. Wide horizontal timelines
 * scroll inside the host.
 *
 * CSS variables: `--fx-timeline-line` (connector color, default `--fx-border-strong`),
 * `--fx-timeline-marker-size` (size of the default dot, default `0.875rem`).
 */
@Component({
  selector: 'fx-timeline',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet],
  host: {
    class: 'block max-w-full min-w-0',
    '[class.overflow-x-auto]': "layout() === 'horizontal'",
    // The name lives on the list; the attribute written on the host is dropped.
    '[attr.aria-label]': 'null',
    '[attr.aria-labelledby]': 'null',
  },
  templateUrl: './timeline.html',
})
export class FxTimeline {
  /** The events; any objects, handed to the templates as `$implicit`. */
  readonly value = input<readonly unknown[] | null | undefined>([]);
  /** Side of the content relative to the line. */
  readonly align = input<FxTimelineAlign>('left');
  /** Direction of the timeline. */
  readonly layout = input<FxTimelineLayout>('vertical');
  /** Accessible name of the list. */
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });
  /** Id of the element that names the list. */
  readonly ariaLabelledby = input<string>(undefined, { alias: 'aria-labelledby' });

  protected readonly content = contentChild(FxTimelineContent);
  protected readonly opposite = contentChild(FxTimelineOpposite);
  protected readonly marker = contentChild(FxTimelineMarker);

  protected readonly cls = computed(() =>
    timelineClasses(this.layout(), this.align(), !!this.opposite()),
  );

  /** `end`: content after the line (right / below), `start`: before it. */
  protected sideOf(index: number): FxTimelineSide {
    const align = this.align();
    if (align === 'alternate') return index % 2 === 0 ? 'end' : 'start';
    return align === 'right' || align === 'bottom' ? 'start' : 'end';
  }
}
