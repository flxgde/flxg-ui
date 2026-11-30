import {
  Directive,
  ElementRef,
  afterRenderEffect,
  computed,
  contentChild,
  contentChildren,
  signal,
  viewChild,
} from '@angular/core';
import { FxTableApi } from './table-api';
import { FxTableCaption } from './table-caption';
import { FxTableColgroup } from './table-colgroup';
import { FxTableEmpty } from './table-empty';
import { FxTableEditing } from './table-editing';
import { FxTableFilterTemplate } from './table-filter-template';
import { FxTableHeaderTemplate } from './table-header-template';
import { FxSortMeta, ariaSortOf } from './table-sort';
import { FxTableColumn } from './column';
import { FxTableRowContext, FxTableRowTemplate } from './table-row-template';

/**
 * Template mode of `FxTable`: the custom templates and the `FxTableApi` handed to the building blocks.
 *
 * Base class of `FxTable` – not for direct use, may change in any release.
 */
@Directive()
export abstract class FxTableTemplate<T> extends FxTableEditing<T> {
  private readonly header = contentChild(FxTableHeaderTemplate);
  private readonly row = contentChild(FxTableRowTemplate);
  private readonly caption = contentChild(FxTableCaption);
  private readonly empty = contentChild(FxTableEmpty);
  private readonly colgroup = contentChild(FxTableColgroup);
  protected readonly filterTemplates = contentChildren(FxTableFilterTemplate);

  /** An `fxTableRow` template switches the table to template mode. */
  protected readonly templateMode = computed(() => !!this.row());
  protected readonly headerTemplate = computed(() => this.header()?.template);
  protected readonly rowTemplate = computed(() => this.row()?.template);
  protected readonly captionTemplate = computed(() => this.caption()?.template);
  protected readonly emptyTemplate = computed(() => this.empty()?.template);
  protected readonly colgroupTemplate = computed(() => this.colgroup()?.template);
  private readonly rowIndexes = computed(
    () => new Map<unknown, number>(this.pageRows().map((row, index) => [row, index])),
  );

  private readonly head = viewChild<ElementRef<HTMLElement>>('head');
  private readonly headerColumns = signal(0);
  /** Width in columns of full-width rows (skeleton, detail, empty): `columns`, else measured from the header. */
  protected readonly spanCount = computed(() => this.columns().length || this.headerColumns() || 1);

  constructor() {
    super();
    afterRenderEffect(() => {
      this.headerTemplate();
      this.columns();
      const cells = this.head()?.nativeElement.querySelector('tr')?.cells;
      this.headerColumns.set(cells ? Array.from(cells).reduce((n, c) => n + c.colSpan, 0) : 0);
    });
  }

  /**
   * What `fxSortable`, `fx-table-checkbox`, `fxSelectableRow` and the other building blocks use (provided as
   * `FX_TABLE_API`). Public only so the provider can reach it; not part of the stable API and may change.
   */
  readonly api: FxTableApi = {
    sortOrder: (field) => this.sortMeta().find((meta) => meta.field === field)?.order,
    toggleSort: (field, event) => this.toggleSort(field, event),
    filterValue: (field) => this.state()?.filters?.[field],
    setFilter: (field, value) => this.setFilter(field, value),
    registerFilterColumn: (column) => this.registerFilterColumn(column),
    filterTemplate: (field) =>
      this.filterTemplates().find((tpl) => tpl.field() === field)?.template,
    filterPanel: () => this.panelMode(),
    filterPanelOpen: () => this.panelVisible(),
    filterPanelId: () => this.filterPanelId,
    toggleFilters: () => this.toggleFilters(),
    closeFilters: (options) => this.closeFilters(options),
    takeFilterFocusRequest: () => this.takeFilterFocusRequest(),
    filterColumns: () => this.panelColumns(),
    activeFilterCount: () => this.activeFilterCount(),
    resultCount: () => this.total(),
    clearFilters: () => this.clearFilters(),
    registerFilterToggle: (element) => this.registerFilterToggle(element),
    selectionMode: () => this.selectionMode(),
    rowClickable: () => this.rowClickable(),
    rowClass: (row) => this.rowStateClass(row),
    isSelected: (row) => this.isRowSelected(row),
    toggleRow: (row) => this.toggleRow(row),
    allState: () => this.allState(),
    toggleAll: () => this.toggleAll(),
    onRowClick: (event, row) => this.onRowClick(event, row),
    onRowKey: (event, row) => this.onRowKey(event, row),
    rowKey: (row) => this.rowKey(row),
    isExpanded: (row) => this.isExpanded(row),
    toggleExpanded: (row) => this.toggleExpanded(row),
    detailId: (row) => this.detailId(row),
    rowIndex: (row) => this.rowIndexes().get(row) ?? -1,
    isReorderable: (field) => this.isReorderable(field),
    registerColumnDrag: (drag, cell) => this.registerColumnDrag(drag, cell),
    lockColumn: (field) => this.lockColumn(field),
    moveColumn: (field, delta) => this.moveColumn(field, delta),
    isEditing: (cell) => this.isEditing(cell),
    beginEdit: (cell, event) => this.beginEdit(cell, event),
    endEdit: (cell, completed, event) => this.endEdit(cell, completed, event),
  };

  protected rowContext(row: unknown): FxTableRowContext {
    const index = this.rowIndexes().get(row) ?? 0;
    return {
      $implicit: row,
      index,
      rowIndex: this.first() + index,
      selected: this.isRowSelected(row),
      expanded: this.isExpanded(row),
      columns: this.orderedColumns() as FxTableRowContext['columns'],
    };
  }

  protected orderOf(column: FxTableColumn<T>): FxSortMeta['order'] | undefined {
    return this.sortMeta().find((meta) => meta.field === column.field)?.order;
  }

  protected ariaSort(column: FxTableColumn<T>): string | null {
    if (!column.sortable) return null;
    return ariaSortOf(this.orderOf(column));
  }

  /** 1-based position of the column in a multi sort with more than one column. */
  protected sortIndex(column: FxTableColumn<T>): number | null {
    const sort = this.sortMeta();
    return sort.length > 1
      ? sort.findIndex((meta) => meta.field === column.field) + 1 || null
      : null;
  }
}
