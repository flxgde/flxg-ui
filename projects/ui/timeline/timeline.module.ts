import { NgModule } from '@angular/core';
import { FxTimeline } from './timeline';
import { FxTimelineContent } from './timeline-content';
import { FxTimelineMarker } from './timeline-marker';
import { FxTimelineOpposite } from './timeline-opposite';

/**
 * All template-facing timeline declarables as one standalone import.
 *
 * @example
 * ```ts
 * @Component({ imports: [FX_TIMELINE] })
 * ```
 */
export const FX_TIMELINE = [
  FxTimeline,
  FxTimelineContent,
  FxTimelineOpposite,
  FxTimelineMarker,
] as const;

/** NgModule form of `FX_TIMELINE` (PrimeNG migration: `TimelineModule` becomes `FxTimelineModule`). */
@NgModule({ imports: [...FX_TIMELINE], exports: [...FX_TIMELINE] })
export class FxTimelineModule {}
