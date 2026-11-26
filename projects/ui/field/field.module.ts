import { NgModule } from '@angular/core';
import { FxFloatLabel } from './float-label';
import { FxIconField } from './icon-field';
import { FxIftaLabel } from './ifta-label';
import { FxInputGroup } from './input-group';
import { FxInputGroupAddon } from './input-group-addon';
import { FxInputIcon } from './input-icon';

/**
 * All template-facing field declarables as one standalone import.
 *
 * @example
 * ```ts
 * @Component({ imports: [FX_FIELDS] })
 * ```
 */
export const FX_FIELDS = [
  FxFloatLabel,
  FxIconField,
  FxIftaLabel,
  FxInputGroup,
  FxInputGroupAddon,
  FxInputIcon,
] as const;

/** NgModule form of `FX_FIELDS` for NgModule-based apps (PrimeNG migration: `FieldModule` becomes `FxFieldsModule`). */
@NgModule({ imports: [...FX_FIELDS], exports: [...FX_FIELDS] })
export class FxFieldsModule {}
