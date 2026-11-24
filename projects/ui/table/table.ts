import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  booleanAttribute,
  computed,
  contentChildren,
  input,
  numberAttribute,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import {
  CdkCell,
  CdkCellDef,
  CdkColumnDef,
  CdkHeaderCell,
  CdkHeaderCellDef,
  CdkHeaderRow,
  CdkHeaderRowDef,
  CdkNoDataRow,
  CdkRow,
  CdkRowDef,
  CdkTable,
} from '@angular/cdk/table';
import { FxCheckbox } from '@flxg/ui/checkbox';
import { FxSkeleton } from '@flxg/ui/skeleton';
import { FxTableColumn } from './column';
import { FxTableCell, FxTableCellContext } from './table-cell';
import { FxTableColumnFilter } from './table-column-filter';
import { FxTableFilterContext, FxTableFilterTemplate } from './table-filter-template';
import { resolveField } from './table-field';
import { FxTableExpandToggle } from './table-expand-toggle';
import { FxTableExpansion } from './table-expansion';
import { FxTablePaginator } from './table-paginator';
import { FxSortMeta } from './table-sort';
import { FxTableSortIcon } from './table-sort-icon';
import {
  TABLE_ALIGN,
  TABLE_CELL_PADDING,
  TABLE_SORT_JUSTIFY,
  TABLE_CELL,
  TABLE_DETAIL,
  TABLE_EMPTY,
  TABLE_HEADER_CELL,
  TABLE_HEADER_INNER,
  TABLE_HOST,
  TABLE_ROOT,
  TABLE_ROW_SELECTABLE,
  TABLE_ROW_SELECTED,
  TABLE_SCROLL,
  TABLE_SORT_BUTTON,
  TABLE_SORT_INDEX,
} from './table.styles';

/**
 * Data table on top of the CDK table. Config mode renders `[value]` with `[columns]`; custom cells
 * are `ng-template[fxCell]`. `selectionMode` + `[(selection)]` select rows (click, Enter / Space, or a column
 * with `type: 'selection'`); `ng-template[fxRowExpansion]` + a column `type: 'expansion'` expands rows.
 * While `loading` and without rows, skeleton rows are shown.
 *
 * ```html
 * <fx-table [value]="users" [columns]="columns" [loading]="loading()" [rows]="10" [rowsPerPageOptions]="[10, 25]" />
 * ```
 *
 * CSS variables: `--fx-table-font-size`, `--fx-table-cell-padding-x`, `--fx-table-cell-padding-y`,
 * `--fx-table-header-bg`.
 */
@Component({
  selector: 'fx-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgTemplateOutlet,
    CdkTable,
    CdkColumnDef,
    CdkHeaderCellDef,
    CdkHeaderCell,
    CdkCellDef,
    CdkCell,
    CdkHeaderRowDef,
    CdkHeaderRow,
    CdkRowDef,
    CdkRow,
    CdkNoDataRow,
    FxSkeleton,
    FxTableSortIcon,
    FxTablePaginator,
    FxTableColumnFilter,
    FxCheckbox,
    FxTableExpandToggle,
  ],
  host: { class: TABLE_HOST },
  templateUrl: './table.html',
})
export class FxTable<T = unknown> extends FxTableExpansion<T> {
  protected readonly styles = {
    root: TABLE_ROOT,
    header: TABLE_HEADER_CELL,
    headerInner: TABLE_HEADER_INNER,
    cell: TABLE_CELL,
    detail: TABLE_DETAIL,
    empty: TABLE_EMPTY,
    align: TABLE_ALIGN,
    padding: TABLE_CELL_PADDING,
    justify: TABLE_SORT_JUSTIFY,
    sortButton: TABLE_SORT_BUTTON,
    sortIndex: TABLE_SORT_INDEX,
    scroll: TABLE_SCROLL,
  };

  /** Shows skeleton rows while there are no rows yet, otherwise dims the rows; sets `aria-busy`. */
  readonly loading = input(false, { transform: booleanAttribute });
  /** Number of skeleton rows while loading. */
  readonly loadingRows = input(5, { transform: numberAttribute });
  /** Text of the empty state; defaults to `labels.noRecords`. */
  readonly emptyMessage = input<string>();
  /** Accessible name of the table. */
  readonly label = input<string>();

  private readonly cells = contentChildren(FxTableCell);
  private readonly filterTemplates = contentChildren(FxTableFilterTemplate);

  protected readonly skeleton = computed(() => this.loading() && this.value().length === 0);
  protected readonly displayRows = computed<readonly unknown[]>(() =>
    this.skeleton()
      ? Array.from({ length: Math.max(1, this.loadingRows()) || 1 }, () => ({}))
      : this.withDetails(this.pageRows()),
  );
  protected readonly columnNames = computed(() => this.columns().map((column) => column.field));
  private readonly templates = computed(
    () => new Map(this.cells().map((cell) => [cell.field(), cell.template])),
  );

  protected rowClass(row: unknown): string {
    if (this.skeleton() || !this.selectionMode()) return '';
    if (this.isRowSelected(row))
      return TABLE_ROW_SELECTED + (this.rowClickable() ? ' cursor-pointer' : '');
    return this.rowClickable() ? TABLE_ROW_SELECTABLE : '';
  }

  protected templateOf(column: FxTableColumn<T>): TemplateRef<FxTableCellContext> | undefined {
    return this.templates().get(column.field);
  }

  protected filterTemplateOf(
    column: FxTableColumn<T>,
  ): TemplateRef<FxTableFilterContext> | undefined {
    return this.filterTemplates().find((tpl) => tpl.field() === column.field)?.template;
  }

  protected cellValue(row: unknown, column: FxTableColumn<T>): unknown {
    return resolveField(row, column.field);
  }

  protected context(row: unknown, column: FxTableColumn<T>): FxTableCellContext {
    return { $implicit: row, value: this.cellValue(row, column), column: column as FxTableColumn };
  }

  protected orderOf(column: FxTableColumn<T>): FxSortMeta['order'] | undefined {
    return this.sortMeta().find((meta) => meta.field === column.field)?.order;
  }

  protected ariaSort(column: FxTableColumn<T>): string | null {
    if (!column.sortable) return null;
    const order = this.orderOf(column);
    return order === 1 ? 'ascending' : order === -1 ? 'descending' : 'none';
  }

  /** 1-based position of the column in a multi sort with more than one column. */
  protected sortIndex(column: FxTableColumn<T>): number | null {
    const sort = this.sortMeta();
    return sort.length > 1
      ? sort.findIndex((meta) => meta.field === column.field) + 1 || null
      : null;
  }
}
