import { Directive, TemplateRef, inject } from '@angular/core';
import { FxTableColumn } from './column';

/** Context of `ng-template[fxTableRow]`. */
export interface FxTableRowContext {
  // `any` so `let-user` in templates is not `unknown`.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  $implicit: any;
  /** Index of the row within the current page. */
  index: number;
  /** Index across all pages (PrimeNG `rowIndex`): `first + index`, equal to `index` without paging; lazy: `state.first + index`. */
  rowIndex: number;
  selected: boolean;
  expanded: boolean;
  /** The `columns` input in display order (`reorderableColumns` applied); empty in pure template mode. */
  columns: readonly FxTableColumn[];
}

/**
 * The body row of template mode (PrimeNG: `pTemplate="body"`): one `<tr>` per row of the current page, after
 * filtering, sorting and paging. Context: `$implicit` = row, `index`, `rowIndex`, `selected`, `expanded`, `columns`. Having
 * this template switches the table to template mode.
 *
 * ```html
 * <ng-template fxTableRow let-user let-index="index">
 *   <tr [fxSelectableRow]="user"><td>{{ user.name }}</td></tr>
 * </ng-template>
 * ```
 */
@Directive({ selector: 'ng-template[fxTableRow]' })
export class FxTableRowTemplate {
  readonly template = inject<TemplateRef<FxTableRowContext>>(TemplateRef);

  static ngTemplateContextGuard(_dir: FxTableRowTemplate, ctx: unknown): ctx is FxTableRowContext {
    return !!ctx;
  }
}
