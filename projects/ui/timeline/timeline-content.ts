import { Directive, TemplateRef, inject } from '@angular/core';
import { FxTimelineContext } from './timeline.types';

/**
 * Content of an event, next to the line (PrimeNG `#content`).
 *
 * ```html
 * <ng-template fxTimelineContent let-event let-i="index">{{ event.status }}</ng-template>
 * ```
 */
@Directive({ selector: 'ng-template[fxTimelineContent]' })
export class FxTimelineContent {
  readonly template = inject<TemplateRef<FxTimelineContext>>(TemplateRef);

  static ngTemplateContextGuard(_dir: FxTimelineContent, ctx: unknown): ctx is FxTimelineContext {
    return !!ctx;
  }
}
