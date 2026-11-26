import { NgModule } from '@angular/core';
import { FxBadge } from './badge';
import { FxOverlayBadge } from './overlay-badge';

/**
 * All template-facing badge declarables as one standalone import.
 *
 * @example
 * ```ts
 * @Component({ imports: [FX_BADGE] })
 * ```
 */
export const FX_BADGE = [FxBadge, FxOverlayBadge] as const;

/** NgModule form of `FX_BADGE` for NgModule-based apps (PrimeNG migration: `BadgeModule` becomes `FxBadgeModule`). */
@NgModule({ imports: [...FX_BADGE], exports: [...FX_BADGE] })
export class FxBadgeModule {}
