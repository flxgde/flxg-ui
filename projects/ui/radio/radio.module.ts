import { NgModule } from '@angular/core';
import { FxRadioGroup } from './radio-group';
import { FxRadio } from './radio';

/**
 * All template-facing radio declarables as one standalone import.
 *
 * @example
 * ```ts
 * @Component({ imports: [FX_RADIO] })
 * ```
 */
export const FX_RADIO = [FxRadioGroup, FxRadio] as const;

/** NgModule form of `FX_RADIO` for NgModule-based apps (PrimeNG migration: `RadioModule` becomes `FxRadioModule`). */
@NgModule({ imports: [...FX_RADIO], exports: [...FX_RADIO] })
export class FxRadioModule {}
