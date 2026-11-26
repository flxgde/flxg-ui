import { NgModule } from '@angular/core';
import { FxSelect } from './select';
import { FxSelectedTemplate } from './selected-template';

/**
 * All template-facing select declarables as one standalone import.
 *
 * @example
 * ```ts
 * @Component({ imports: [FX_SELECT] })
 * ```
 */
export const FX_SELECT = [FxSelect, FxSelectedTemplate] as const;

/** NgModule form of `FX_SELECT` for NgModule-based apps (PrimeNG migration: `SelectModule` becomes `FxSelectModule`). */
@NgModule({ imports: [...FX_SELECT], exports: [...FX_SELECT] })
export class FxSelectModule {}
