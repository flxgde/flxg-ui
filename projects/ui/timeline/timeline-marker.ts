import { Directive, TemplateRef, inject } from '@angular/core';
import { FxTimelineContext } from './timeline.types';

/**
 * Replaces the default dot on the line (PrimeNG `#marker`). Markers are decorative and hidden from
 * assistive technology, so put the information into the content, too.
 *
 * ```html
 * <ng-template fxTimelineMarker let-event><fx-avatar [label]="event.initials" /></ng-template>
 * ```
 */
@Directive({ selector: 'ng-template[fxTimelineMarker]' })
export class FxTimelineMarker {
  readonly template = inject<TemplateRef<FxTimelineContext>>(TemplateRef);

  static ngTemplateContextGuard(_dir: FxTimelineMarker, ctx: unknown): ctx is FxTimelineContext {
    return !!ctx;
  }
}
