import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  booleanAttribute,
  computed,
  contentChildren,
  input,
  model,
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
import { injectFxConfig } from '@flxg/ui';
import { FxSkeleton } from '@flxg/ui/skeleton';
import { FxTableColumn } from './column';
import { FxTableCell, FxTableCellContext } from './table-cell';
import { resolveField } from './table-field';
import { FxSortMeta, FxTableCustomSort, nextSortMeta, sortRows } from './table-sort';
import { FxSortMode, FxTableState, sortMetaOf, withSortMeta } from './table-state';
import { FxTableSortIcon } from './table-sort-icon';
import {
  TABLE_ALIGN,
  TABLE_CELL_PADDING,
  TABLE_SORT_JUSTIFY,
  TABLE_CELL,
  TABLE_EMPTY,
  TABLE_HEADER_CELL,
  TABLE_HOST,
  TABLE_ROOT,
  TABLE_SORT_BUTTON,
  TABLE_SORT_INDEX,
} from './table.styles';

/**
 * Data table on top of the CDK table. Config mode renders `[value]` with `[columns]`; custom cells
 * are `ng-template[fxCell]`. While `loading` and without rows, skeleton rows are shown.
 *
 * ```html
 * <fx-table [value]="users" [columns]="columns" [loading]="loading()" />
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
  ],
  host: { class: TABLE_HOST },
  templateUrl: './table.html',
})
export class FxTable<T = unknown> {
  protected readonly config = injectFxConfig();
  protected readonly styles = {
    root: TABLE_ROOT,
    header: TABLE_HEADER_CELL,
    cell: TABLE_CELL,
    empty: TABLE_EMPTY,
    align: TABLE_ALIGN,
    padding: TABLE_CELL_PADDING,
    justify: TABLE_SORT_JUSTIFY,
    sortButton: TABLE_SORT_BUTTON,
    sortIndex: TABLE_SORT_INDEX,
  };

  /** The rows. */
  readonly value = input<readonly T[]>([]);
  /** Column definitions of config mode. */
  readonly columns = input<readonly FxTableColumn<T>[]>([]);
  /** Shows skeleton rows while there are no rows yet, otherwise dims the rows; sets `aria-busy`. */
  readonly loading = input(false, { transform: booleanAttribute });
  /** Number of skeleton rows while loading. */
  readonly loadingRows = input(5, { transform: numberAttribute });
  /** Text of the empty state; defaults to `labels.noRecords`. */
  readonly emptyMessage = input<string>();
  /** Accessible name of the table. */
  readonly label = input<string>();

  /** Two-way state: the active sort (`sortField` + `sortOrder`, or `multiSort`). */
  readonly state = model<FxTableState>();
  /**
   * `single`: one sorted column. `multiple`: ctrl / meta click adds columns, a plain click sorts by that column only.
   */
  readonly sortMode = input<FxSortMode>('single');
  /** A third click on a sorted column removes the sort instead of starting over with ascending. */
  readonly removableSort = input(false, { transform: booleanAttribute });
  /** Sorts empty values (`null`, `undefined`, `NaN`) last in both directions. Default: like PrimeNG (first when ascending). */
  readonly emptyLast = input(false, { transform: booleanAttribute });
  /** Replaces the built-in comparison, see `FxTableCustomSort`. */
  readonly customSort = input<FxTableCustomSort<T>>();

  private readonly cells = contentChildren(FxTableCell);

  protected readonly skeleton = computed(() => this.loading() && this.value().length === 0);
  private readonly collator = computed(() => new Intl.Collator(this.config.locale));
  protected readonly sortMeta = computed(() => sortMetaOf(this.state(), this.sortMode()));
  private readonly sorted = computed<readonly T[]>(() => {
    const sort = this.sortMeta();
    const rows = this.value();
    if (!sort.length) return rows;
    return (
      this.customSort()?.(rows, sort) ?? sortRows(rows, sort, this.collator(), this.emptyLast())
    );
  });
  protected readonly rows = computed<readonly unknown[]>(() =>
    this.skeleton()
      ? Array.from({ length: Math.max(1, this.loadingRows()) || 1 }, () => ({}))
      : this.sorted(),
  );
  protected readonly columnNames = computed(() => this.columns().map((column) => column.field));
  private readonly templates = computed(
    () => new Map(this.cells().map((cell) => [cell.field(), cell.template])),
  );

  protected templateOf(column: FxTableColumn<T>): TemplateRef<FxTableCellContext> | undefined {
    return this.templates().get(column.field);
  }

  protected valueOf(row: unknown, column: FxTableColumn<T>): unknown {
    return resolveField(row, column.field);
  }

  protected context(row: unknown, column: FxTableColumn<T>): FxTableCellContext {
    return { $implicit: row, value: this.valueOf(row, column), column: column as FxTableColumn };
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

  protected toggleSort(column: FxTableColumn<T>, event: MouseEvent): void {
    const mode = this.sortMode();
    const next = nextSortMeta(this.sortMeta(), column.field, {
      additive: mode === 'multiple' && (event.ctrlKey || event.metaKey),
      removable: this.removableSort(),
    });
    this.state.update((state) => withSortMeta(state, next, mode));
  }
}
