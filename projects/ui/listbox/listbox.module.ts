import { NgModule } from '@angular/core';
import { FxListbox } from './listbox';
import { FxOption } from './option';
import { FxOptionTemplate } from './option-template';
import { FxOptionGroupTemplate } from './option-group-template';

/**
 * All template-facing listbox declarables as one standalone import.
 *
 * @example
 * ```ts
 * @Component({ imports: [FX_LISTBOX] })
 * ```
 */
export const FX_LISTBOX = [FxListbox, FxOption, FxOptionTemplate, FxOptionGroupTemplate] as const;

/** NgModule form of `FX_LISTBOX` for NgModule-based apps (PrimeNG migration: `ListboxModule` becomes `FxListboxModule`). */
@NgModule({ imports: [...FX_LISTBOX], exports: [...FX_LISTBOX] })
export class FxListboxModule {}
