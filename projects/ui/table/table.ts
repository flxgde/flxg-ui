import { getPath } from '@flxg/ui';
import {
  AnimationCallbackEvent,
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  afterNextRender,
  booleanAttribute,
  computed,
  contentChildren,
  effect,
  inject,
  input,
  numberAttribute,
  signal,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { CdkFixedSizeVirtualScroll, CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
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
import { fxDetailLeave } from './table-detail-leave';
import { FxTableColumn } from './column';
import { FxTableCell, FxTableCellContext } from './table-cell';
import { FxColumnEditor, FxColumnEditorContext, warnEditableColumns } from './table-column-editor';
import { FxEditableCell } from './table-editable-cell';
import { FxReorderableColumn } from './table-reorderable-column';
import { FxTableColumnFilter } from './table-column-filter';
import { FxTableFilterPanel } from './table-filter-panel';
import { FxTableFilterToggle } from './table-filter-toggle';
import { FxTableFilterContext } from './table-filter-template';
import { FxTableExpandToggle } from './table-expand-toggle';
import { FX_TABLE_API } from './table-api';
import { FxTableScroll } from './table-scroll';
import { FxTablePaginator } from './table-paginator';
import { FxTableSortIcon } from './table-sort-icon';
import { TABLE_DETAIL_BODY, TABLE_DETAIL_ENTER, TABLE_HOST, TABLE_STYLES } from '@flxg/ui/private';

/**
 * Data table on top of the CDK table. Config mode renders `[value]` with `[columns]`; custom cells
 * are `ng-template[fxCell]`. `selectionMode` + `[(selection)]` select rows (click, Enter / Space, or a column
 * with `type: 'selection'`); `ng-template[fxRowExpansion]` + a column `type: 'expansion'` expands rows.
 * While `loading` and without rows, skeleton rows are shown. `scrollHeight` scrolls the body under a sticky header,
 * `virtualScroll` renders only the visible rows.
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
    CdkVirtualScrollViewport,
    CdkFixedSizeVirtualScroll,
    FxSkeleton,
    FxTableSortIcon,
    FxTablePaginator,
    FxTableColumnFilter,
    FxTableFilterPanel,
    FxTableFilterToggle,
    FxCheckbox,
    FxTableExpandToggle,
    FxEditableCell,
    FxReorderableColumn,
  ],
  providers: [{ provide: FX_TABLE_API, useFactory: () => inject(FxTable).api }],
  host: { class: TABLE_HOST },
  templateUrl: './table.html',
})
export class FxTable<T = unknown> extends FxTableScroll<T> {
  protected readonly styles = TABLE_STYLES;
  protected readonly detailLeave: (event: AnimationCallbackEvent) => void = fxDetailLeave;
  private readonly ready = signal(false);
  protected readonly detailBody = computed(() =>
    this.ready() ? `${TABLE_DETAIL_BODY} ${TABLE_DETAIL_ENTER}` : TABLE_DETAIL_BODY,
  );

  /** Shows skeleton rows while there are no rows yet, otherwise dims the rows; sets `aria-busy`. */
  readonly loading = input(false, { transform: booleanAttribute });
  /** Number of skeleton rows while loading. */
  readonly loadingRows = input(5, {
    transform: (value: unknown) => Math.max(1, Math.floor(numberAttribute(value, 1))),
  });
  /** Text of the empty state; defaults to `labels.noRecords`. */
  readonly emptyMessage = input<string>();
  /** Accessible name of the table. */
  readonly label = input<string>();

  private readonly cells = contentChildren(FxTableCell);
  private readonly editors = contentChildren(FxColumnEditor);

  protected readonly skeleton = computed(() => this.loading() && this.value().length === 0);
  protected readonly displayRows = computed<readonly unknown[]>(() =>
    this.skeleton()
      ? Array.from({ length: this.loadingRows() }, () => ({}))
      : this.virtual()
        ? this.pageRows()
        : this.withDetails(this.pageRows()),
  );
  protected readonly columnNames = computed(() =>
    this.orderedColumns().map((column) => column.field),
  );
  private readonly templates = computed(
    () => new Map(this.cells().map((cell) => [cell.field(), cell.template])),
  );

  private readonly editorTemplates = computed(
    () => new Map(this.editors().map((editor) => [editor.field(), editor.template])),
  );

  constructor() {
    super();
    afterNextRender(() => this.ready.set(true));
    effect(() => warnEditableColumns(this.columns(), this.editors()));
  }

  protected templateOf(column: FxTableColumn<T>): TemplateRef<FxTableCellContext> | undefined {
    return this.templates().get(column.field);
  }

  /** The editor template of an editable data column; `undefined` keeps the column read-only. */
  protected editorOf(column: FxTableColumn<T>): TemplateRef<FxColumnEditorContext> | undefined {
    return column.editable && !column.type ? this.editorTemplates().get(column.field) : undefined;
  }

  protected filterTemplateOf(
    column: FxTableColumn<T>,
  ): TemplateRef<FxTableFilterContext> | undefined {
    return this.filterTemplates().find((tpl) => tpl.field() === column.field)?.template;
  }

  protected cellValue(row: unknown, column: FxTableColumn<T>): unknown {
    return getPath(row, column.field);
  }

  protected editorContext(row: unknown, column: FxTableColumn<T>): FxColumnEditorContext {
    return this.cellContext(row, column);
  }

  protected context(row: unknown, column: FxTableColumn<T>): FxTableCellContext {
    return this.cellContext(row, column);
  }

  /** `FxTableCellContext` and `FxColumnEditorContext` have the same shape. */
  private cellContext(
    row: unknown,
    column: FxTableColumn<T>,
  ): FxTableCellContext & FxColumnEditorContext {
    return { $implicit: row, value: this.cellValue(row, column), column: column as FxTableColumn };
  }
}
