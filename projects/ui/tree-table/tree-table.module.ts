import { NgModule } from '@angular/core';
import { FxTreeTable } from './tree-table';
import { FxTreeTableHeader } from './tree-table-header';
import { FxTreeTableRowTemplate } from './tree-table-row-template';
import { FxTreeTableToggler } from './tree-table-toggler';

/**
 * All template-facing tree table declarables as one standalone import.
 *
 * @example
 * ```ts
 * @Component({ imports: [FX_TREE_TABLE] })
 * ```
 */
export const FX_TREE_TABLE = [
  FxTreeTable,
  FxTreeTableHeader,
  FxTreeTableRowTemplate,
  FxTreeTableToggler,
] as const;

/** NgModule form of `FX_TREE_TABLE` (PrimeNG migration: `TreeTableModule` becomes `FxTreeTableModule`). */
@NgModule({ imports: [...FX_TREE_TABLE], exports: [...FX_TREE_TABLE] })
export class FxTreeTableModule {}
