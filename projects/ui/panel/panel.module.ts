import { NgModule } from '@angular/core';
import { FxPanel } from './panel';
import { FxPanelHeader } from './panel-header';
import { FxPanelActions } from './panel-actions';

/**
 * All template-facing panel declarables as one standalone import.
 *
 * @example
 * ```ts
 * @Component({ imports: [FX_PANEL] })
 * ```
 */
export const FX_PANEL = [FxPanel, FxPanelHeader, FxPanelActions] as const;

/** NgModule form of `FX_PANEL` for NgModule-based apps (PrimeNG migration: `PanelModule` becomes `FxPanelModule`). */
@NgModule({ imports: [...FX_PANEL], exports: [...FX_PANEL] })
export class FxPanelModule {}
