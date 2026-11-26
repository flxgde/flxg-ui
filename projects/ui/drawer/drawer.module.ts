import { NgModule } from '@angular/core';
import { FxDrawer } from './drawer';
import { FxDrawerFooter } from './drawer-footer';

/**
 * All template-facing drawer declarables as one standalone import.
 *
 * @example
 * ```ts
 * @Component({ imports: [FX_DRAWER] })
 * ```
 */
export const FX_DRAWER = [FxDrawer, FxDrawerFooter] as const;

/** NgModule form of `FX_DRAWER` for NgModule-based apps (PrimeNG migration: `DrawerModule` becomes `FxDrawerModule`). */
@NgModule({ imports: [...FX_DRAWER], exports: [...FX_DRAWER] })
export class FxDrawerModule {}
