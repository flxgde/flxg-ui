import { Directive, TemplateRef, inject } from '@angular/core';

/** Context of `ng-template[fxRowExpansion]`. */
export interface FxRowExpansionContext {
  // `any` so `let-user` in templates is not `unknown`.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  $implicit: any;
}

/**
 * Content of an expanded row (PrimeNG: `pTemplate="rowexpansion"`), rendered in an extra full-width row below
 * the row. Context: `$implicit` = the row. Needs `dataKey` and a column with `type: 'expansion'` (or your own
 * toggle calling the table's expansion state).
 *
 * ```html
 * <fx-table [value]="orders" [columns]="columns" dataKey="id" [(expandedRowKeys)]="expanded">
 *   <ng-template fxRowExpansion let-order>Items of order {{ order.id }}</ng-template>
 * </fx-table>
 * ```
 */
@Directive({ selector: 'ng-template[fxRowExpansion]' })
export class FxRowExpansion {
  readonly template = inject<TemplateRef<FxRowExpansionContext>>(TemplateRef);

  static ngTemplateContextGuard(_dir: FxRowExpansion, ctx: unknown): ctx is FxRowExpansionContext {
    return !!ctx;
  }
}
