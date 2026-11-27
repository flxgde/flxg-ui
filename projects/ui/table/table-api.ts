import { InjectionToken, TemplateRef, inject } from '@angular/core';
import { DragRef } from '@angular/cdk/drag-drop';
import { FxTableColumn } from './column';
import { FxTableFilterContext } from './table-filter-template';
import { FxEditCell } from './table-edit-cell';
import { FxTableEditEvent } from './table-edit-event';
import { FxSelectionMode } from './table-selection';
import { FxSortOrder } from './table-sort';

/** State of the select-all checkbox: over all rows of the filtered result. */
export interface FxTableAllState {
  checked: boolean;
  indeterminate: boolean;
  /** No rows to select. */
  empty: boolean;
}

/**
 * What the building blocks of template mode (`fxSortable`, `fx-table-checkbox`, `fxSelectableRow`, …) need from
 * their parent `fx-table`, provided under `FX_TABLE_API`. Every method reads signals, so calling it in a template or
 * `computed` is reactive. Not meant to be called by apps; use the table's own API (`filterGlobal`, `[(state)]`).
 */
export interface FxTableApi {
  sortOrder(field: string): FxSortOrder | undefined;
  toggleSort(field: string, event: Pick<MouseEvent, 'ctrlKey' | 'metaKey'>): void;
  filterValue(field: string): unknown;
  setFilter(field: string, value: unknown): void;
  /** Registers the definition of a filter button; returns the function that unregisters it. */
  registerFilterColumn(column: FxTableColumn): () => void;
  filterTemplate(field: string): TemplateRef<FxTableFilterContext> | undefined;
  /** `filterDisplay="panel"`: the per-column funnels are hidden. */
  filterPanel(): boolean;
  filterPanelOpen(): boolean;
  filterPanelId(): string;
  toggleFilters(): void;
  closeFilters(options?: { restoreFocus?: boolean }): void;
  /** True once after a user action opened the panel (programmatic `filterPanelOpen` must not steal focus). */
  takeFilterFocusRequest(): boolean;
  /** Filterable columns (config columns and registered `fx-table-filter` blocks). */
  filterColumns(): readonly FxTableColumn[];
  activeFilterCount(): number;
  /** Number of rows after filtering (all pages). */
  resultCount(): number;
  clearFilters(): void;
  /** Registers the button that opens the panel (focus returns there); returns the function that unregisters it. */
  registerFilterToggle(element: HTMLElement): () => void;
  selectionMode(): FxSelectionMode | undefined;
  rowClickable(): boolean;
  rowClass(row: unknown): string;
  isSelected(row: unknown): boolean;
  toggleRow(row: unknown): void;
  allState(): FxTableAllState;
  toggleAll(): void;
  onRowClick(event: MouseEvent, row: unknown): void;
  onRowKey(event: KeyboardEvent, row: unknown): void;
  rowKey(row: unknown): string | undefined;
  isExpanded(row: unknown): boolean;
  toggleExpanded(row: unknown): void;
  detailId(row: unknown): string;
  /** Index of the row within the current page. */
  rowIndex(row: unknown): number;
  /** Whether the header cell of `field` can be reordered (`reorderableColumns` on, a data column). */
  isReorderable(field: string): boolean;
  /** Adds a header cell as drag item of the column reorder; returns the function that removes it. */
  registerColumnDrag(drag: DragRef<string>, cell: HTMLElement): () => void;
  /** Keeps the column in place (`fxReorderableColumnDisabled`); returns the function that unlocks it. */
  lockColumn(field: string): () => void;
  /** Moves the column `delta` data columns left (negative) or right and announces it. */
  moveColumn(field: string, delta: number): void;
  isEditing(cell: FxEditCell): boolean;
  beginEdit(cell: FxEditCell, event: FxTableEditEvent): void;
  endEdit(cell: FxEditCell, completed: boolean, event: FxTableEditEvent): void;
}

/** Provided by `fx-table` for everything inside it (header and row templates included). */
export const FX_TABLE_API = new InjectionToken<FxTableApi>('FX_TABLE_API');

/** The parent table of a building block; fails with a clear error outside an `fx-table`. */
export function injectTable(): FxTableApi {
  const table = inject(FX_TABLE_API, { optional: true });
  if (!table) {
    throw new Error('@flxg/ui: this building block must be used inside an <fx-table> template.');
  }
  return table;
}
