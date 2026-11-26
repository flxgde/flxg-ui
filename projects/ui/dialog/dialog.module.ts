import { NgModule } from '@angular/core';
import { FxDialogLayout } from './dialog-layout';
import { FxDialogFooter } from './dialog-footer';
import { FxInlineDialog } from './inline-dialog';
import { FxDialogContent } from './dialog-content';

/**
 * All template-facing dialog declarables as one standalone import.
 *
 * @example
 * ```ts
 * @Component({ imports: [FX_DIALOG] })
 * ```
 */
export const FX_DIALOG = [FxDialogLayout, FxDialogFooter, FxInlineDialog, FxDialogContent] as const;

/** NgModule form of `FX_DIALOG` for NgModule-based apps (PrimeNG migration: `DialogModule` becomes `FxDialogModule`). */
@NgModule({ imports: [...FX_DIALOG], exports: [...FX_DIALOG] })
export class FxDialogModule {}
