import { NgModule } from '@angular/core';
import { FxTree } from './tree';
import { FxTreeNodeTemplate } from './tree-node-template';

/**
 * All template-facing tree declarables as one standalone import.
 *
 * @example
 * ```ts
 * @Component({ imports: [FX_TREE] })
 * ```
 */
export const FX_TREE = [FxTree, FxTreeNodeTemplate] as const;

/** NgModule form of `FX_TREE` (PrimeNG migration: `TreeModule` becomes `FxTreeModule`). */
@NgModule({ imports: [...FX_TREE], exports: [...FX_TREE] })
export class FxTreeModule {}
