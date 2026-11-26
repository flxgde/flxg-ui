import { NgModule } from '@angular/core';
import { FxMenu } from './menu';
import { FxMenuTrigger } from './menu-trigger';

/**
 * All template-facing menu declarables as one standalone import.
 *
 * @example
 * ```ts
 * @Component({ imports: [FX_MENU] })
 * ```
 */
export const FX_MENU = [FxMenu, FxMenuTrigger] as const;

/** NgModule form of `FX_MENU` for NgModule-based apps (PrimeNG migration: `MenuModule` becomes `FxMenuModule`). */
@NgModule({ imports: [...FX_MENU], exports: [...FX_MENU] })
export class FxMenuModule {}
