import { NgModule } from '@angular/core';
import { FxTreeNodeTemplate } from '@flxgde/ui/tree';
import { FxTreeSelect } from './tree-select';

/**
 * All template-facing tree-select declarables as one standalone import (`fxTreeNode` is the template directive of `@flxgde/ui/tree`).
 *
 * @example
 * ```ts
 * @Component({ imports: [FX_TREE_SELECT] })
 * ```
 */
export const FX_TREE_SELECT = [FxTreeSelect, FxTreeNodeTemplate] as const;

/** NgModule form of `FX_TREE_SELECT` (PrimeNG migration: `TreeSelectModule` becomes `FxTreeSelectModule`). */
@NgModule({ imports: [...FX_TREE_SELECT], exports: [...FX_TREE_SELECT] })
export class FxTreeSelectModule {}
