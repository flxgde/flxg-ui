import { Directive, TemplateRef, inject, input } from '@angular/core';
import { FxTableColumn } from './column';

/** Context of `ng-template[fxFilter]`. */
export interface FxTableFilterContext {
  // `any` so `let-value` in templates is not `unknown`.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  $implicit: any;
  /** Sets the filter value of the column; an empty value (`null`, `''`, `[]`) removes the filter. */
  filter: (value: unknown) => void;
  /** Closes the popover. */
  close: () => void;
  column: FxTableColumn;
}

/**
 * Filter control of a column with `filter: 'custom'` (PrimeNG: `pTemplate="filter"`). Context: `$implicit` =
 * the current filter value, `filter(value)` sets it, `close()` closes the popover. Matching uses the column's
 * `matchMode` (`equals` by default) or `filterFn`.
 *
 * ```html
 * <ng-template fxFilter="role" let-value let-filter="filter">
 *   <fx-multiselect [options]="roles" [value]="value" (valueChange)="filter($event)" />
 * </ng-template>
 * ```
 */
@Directive({ selector: 'ng-template[fxFilter]' })
export class FxTableFilterTemplate {
  /** The `field` of the column this template filters. */
  readonly field = input.required<string>({ alias: 'fxFilter' });
  readonly template = inject<TemplateRef<FxTableFilterContext>>(TemplateRef);

  static ngTemplateContextGuard(
    _dir: FxTableFilterTemplate,
    ctx: unknown,
  ): ctx is FxTableFilterContext {
    return !!ctx;
  }
}
