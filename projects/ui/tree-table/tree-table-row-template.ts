import { Directive, TemplateRef, inject } from '@angular/core';
import { FxTreeNode } from '@flxgde/ui';
import { FxTreeTableRow } from './tree-table-row';

/** Context of `ng-template[fxTreeTableRow]`. */
export interface FxTreeTableRowContext {
  $implicit: FxTreeTableRow;
  node: FxTreeNode;
  level: number;
  expanded: boolean;
}

/**
 * The cells of a row in template mode (PrimeNG: `pTemplate="body"`). The table renders the `<tr>` (ARIA,
 * keyboard, selection); write only the `<td>`s. Context: `$implicit` = the row (`node`, `level`, `expanded`,
 * `toggle()`, pass it to `fx-tree-table-toggler`), plus `node`, `level` and `expanded` as shortcuts.
 *
 * ```html
 * <ng-template fxTreeTableRow let-row>
 *   <td><fx-tree-table-toggler [row]="row">{{ row.node.label }}</fx-tree-table-toggler></td>
 *   <td>{{ row.node.data.size }}</td>
 * </ng-template>
 * ```
 */
@Directive({ selector: 'ng-template[fxTreeTableRow]' })
export class FxTreeTableRowTemplate {
  readonly template = inject<TemplateRef<FxTreeTableRowContext>>(TemplateRef);

  static ngTemplateContextGuard(
    _dir: FxTreeTableRowTemplate,
    ctx: unknown,
  ): ctx is FxTreeTableRowContext {
    return !!ctx;
  }
}
