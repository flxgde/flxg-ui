import { Directive, TemplateRef, inject, input } from '@angular/core';
import { FxTableColumn } from './column';

/** Context of `ng-template[fxCell]`. */
export interface FxTableCellContext {
  // `any` so `let-user` in templates is not `unknown`.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  $implicit: any;
  /** The value of the column's field. */
  value: unknown;
  column: FxTableColumn;
}

/**
 * Custom cell content of one column in config mode. The value is the column's `field`.
 * Context: `$implicit` = row, `value` = the cell value, `column`.
 *
 * ```html
 * <fx-table [value]="users" [columns]="columns">
 *   <ng-template fxCell="status" let-user>
 *     <fx-tag [severity]="user.active ? 'success' : 'secondary'">{{ user.status }}</fx-tag>
 *   </ng-template>
 * </fx-table>
 * ```
 */
@Directive({ selector: 'ng-template[fxCell]' })
export class FxTableCell {
  /** The `field` of the column this template renders. */
  readonly field = input.required<string>({ alias: 'fxCell' });
  readonly template = inject<TemplateRef<FxTableCellContext>>(TemplateRef);

  static ngTemplateContextGuard(_dir: FxTableCell, ctx: unknown): ctx is FxTableCellContext {
    return !!ctx;
  }
}
