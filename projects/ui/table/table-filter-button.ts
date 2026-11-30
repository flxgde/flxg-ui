import { ChangeDetectionStrategy, Component, computed, effect, input } from '@angular/core';
import { FxOptionAccessor } from '@flxgde/ui';
import { FxTableColumn } from './column';
import { injectTable } from './table-api';
import { FxTableColumnFilter } from './table-column-filter';
import { FxFilterMatchMode, FxFilterType } from './table-filter';

/**
 * Column filter button for a custom header (PrimeNG: `<p-columnFilter>`): same popover, filter types and match
 * modes as the `filter` option of a column. The value lives in `state.filters[field]`.
 *
 * ```html
 * <th>Name <fx-table-filter field="name" /></th>
 * ```
 *
 * With `filterDisplay="panel"` on the table it renders nothing and only registers its column for the filter panel.
 */
@Component({
  selector: 'fx-table-filter',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxTableColumnFilter],
  host: { class: 'inline-flex align-middle' },
  template: `
    @if (!table.filterPanel()) {
      <fx-table-column-filter
        [column]="column()"
        [value]="table.filterValue(field())"
        [template]="table.filterTemplate(field())"
        (valueChange)="table.setFilter(field(), $event)"
      />
    }
  `,
})
export class FxTableFilter {
  protected readonly table = injectTable();

  /** Row property the filter applies to (dotted path); also the key in `state.filters`. */
  readonly field = input.required<string>();
  /** `text`, `boolean`, `options`, `date` (with `matchMode`) or `custom`. */
  readonly type = input<FxFilterType>('text');
  /** Name of the column in the accessible label of the button; default `field`. */
  readonly header = input<string>();
  readonly matchMode = input<FxFilterMatchMode>();
  /** Replaces the match mode: `(cellValue, filterValue) => boolean`. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  readonly filterFn = input<(value: any, filter: any) => boolean>();
  readonly dataKey = input<string>();
  /** Choices of `type="options"`: values or objects like `options` of the select. */
  readonly options = input<readonly unknown[]>();
  /** Label of an option (key, dot path or function). */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  readonly optionLabel = input<FxOptionAccessor<any, string>>();
  /** Value of an option (key, dot path or function); the filter value is an array of these. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  readonly optionValue = input<FxOptionAccessor<any, unknown>>();

  protected readonly column = computed<FxTableColumn>(() => ({
    field: this.field(),
    header: this.header(),
    filter: this.type(),
    matchMode: this.matchMode(),
    filterFn: this.filterFn(),
    dataKey: this.dataKey(),
    filterOptions: this.options(),
    optionLabel: this.optionLabel(),
    optionValue: this.optionValue(),
  }));

  constructor() {
    effect((onCleanup) => onCleanup(this.table.registerFilterColumn(this.column())));
  }
}
