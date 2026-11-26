import { NgModule } from '@angular/core';
import { FxCard } from './card';
import { FxCardHeader } from './card-header';
import { FxCardFooter } from './card-footer';

/**
 * All template-facing card declarables as one standalone import.
 *
 * @example
 * ```ts
 * @Component({ imports: [FX_CARD] })
 * ```
 */
export const FX_CARD = [FxCard, FxCardHeader, FxCardFooter] as const;

/** NgModule form of `FX_CARD` for NgModule-based apps (PrimeNG migration: `CardModule` becomes `FxCardModule`). */
@NgModule({ imports: [...FX_CARD], exports: [...FX_CARD] })
export class FxCardModule {}
