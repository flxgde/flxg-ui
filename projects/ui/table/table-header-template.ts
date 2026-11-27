import { Directive, TemplateRef, inject } from '@angular/core';
import { FxTableColumn } from './column';

/** Context of `ng-template[fxTableHeader]`. */
export interface FxTableHeaderContext {
  /** The `columns` input in display order (`reorderableColumns` applied); empty in pure template mode. */
  $implicit: readonly FxTableColumn[];
}

/**
 * The header rows of template mode (PrimeNG: `pTemplate="header"`): your own `<tr>`s with `<th>` cells, rendered
 * inside `<thead>`. Use `th[fxSortable]`, `fx-table-sort-icon`, `fx-table-filter` and `fx-table-header-checkbox`
 * inside. Needs an `fxTableRow` template next to it.
 *
 * ```html
 * <ng-template fxTableHeader>
 *   <tr><th fxSortable="name">Name <fx-table-sort-icon /></th></tr>
 * </ng-template>
 * ```
 */
@Directive({ selector: 'ng-template[fxTableHeader]' })
export class FxTableHeaderTemplate {
  readonly template = inject<TemplateRef<FxTableHeaderContext>>(TemplateRef);

  static ngTemplateContextGuard(
    _dir: FxTableHeaderTemplate,
    ctx: unknown,
  ): ctx is FxTableHeaderContext {
    return !!ctx;
  }
}
