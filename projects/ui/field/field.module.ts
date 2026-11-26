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
 * @Component({ imports: [FX_FIELD] })
 * ```
 */
export const FX_FIELD = [
  FxFloatLabel,
  FxIconField,
  FxIftaLabel,
  FxInputGroup,
  FxInputGroupAddon,
  FxInputIcon,
] as const;

/** NgModule form of `FX_FIELD` for NgModule-based apps. */
@NgModule({ imports: [...FX_FIELD], exports: [...FX_FIELD] })
export class FxFieldModule {}
