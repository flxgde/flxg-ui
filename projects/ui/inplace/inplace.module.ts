import { NgModule } from '@angular/core';
import { FxInplace } from './inplace';
import { FxInplaceDisplay } from './inplace-display';
import { FxInplaceContent } from './inplace-content';

/**
 * All template-facing inplace declarables as one standalone import.
 *
 * @example
 * ```ts
 * @Component({ imports: [FX_INPLACE] })
 * ```
 */
export const FX_INPLACE = [FxInplace, FxInplaceDisplay, FxInplaceContent] as const;

/** NgModule form of `FX_INPLACE` for NgModule-based apps (PrimeNG migration: `InplaceModule` becomes `FxInplaceModule`). */
@NgModule({ imports: [...FX_INPLACE], exports: [...FX_INPLACE] })
export class FxInplaceModule {}
