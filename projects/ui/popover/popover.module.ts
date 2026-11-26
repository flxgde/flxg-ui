import { NgModule } from '@angular/core';
import { FxPopover } from './popover';
import { FxPopoverTrigger } from './popover-trigger';

/**
 * All template-facing popover declarables as one standalone import.
 *
 * @example
 * ```ts
 * @Component({ imports: [FX_POPOVER] })
 * ```
 */
export const FX_POPOVER = [FxPopover, FxPopoverTrigger] as const;

/** NgModule form of `FX_POPOVER` for NgModule-based apps (PrimeNG migration: `PopoverModule` becomes `FxPopoverModule`). */
@NgModule({ imports: [...FX_POPOVER], exports: [...FX_POPOVER] })
export class FxPopoverModule {}
