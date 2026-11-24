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
import { injectFxConfig } from '@flxg/ui';
import { FxSkeleton } from '@flxg/ui/skeleton';
import { FxTableColumn } from './column';
import { FxTableCell, FxTableCellContext } from './table-cell';
import { resolveField } from './table-field';
import {
  TABLE_ALIGN,
  TABLE_CELL,
  TABLE_EMPTY,
  TABLE_HEADER_CELL,
  TABLE_HOST,
  TABLE_ROOT,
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

  private readonly cells = contentChildren(FxTableCell);

  protected readonly skeleton = computed(() => this.loading() && this.value().length === 0);
  protected readonly rows = computed<readonly unknown[]>(() =>
    this.skeleton() ? Array.from({ length: Math.max(1, this.loadingRows()) || 1 }, () => ({})) : this.value(),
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
}
