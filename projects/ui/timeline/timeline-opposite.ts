import { Directive, TemplateRef, inject } from '@angular/core';
import { FxTimelineContext } from './timeline.types';

/**
 * Content on the other side of the line, e.g. a date (PrimeNG `#opposite`).
 *
 * ```html
 * <ng-template fxTimelineOpposite let-event>{{ event.date }}</ng-template>
 * ```
 */
@Directive({ selector: 'ng-template[fxTimelineOpposite]' })
export class FxTimelineOpposite {
  readonly template = inject<TemplateRef<FxTimelineContext>>(TemplateRef);

  static ngTemplateContextGuard(_dir: FxTimelineOpposite, ctx: unknown): ctx is FxTimelineContext {
    return !!ctx;
  }
}
