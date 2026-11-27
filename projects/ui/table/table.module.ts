import { NgModule } from '@angular/core';
import { FxTable } from './table';
import { FxTableCell } from './table-cell';
import { FxTableFilterTemplate } from './table-filter-template';
import { FxRowExpansion } from './table-row-expansion';
import { FxTableCaption } from './table-caption';
import { FxTableColgroup } from './table-colgroup';
import { FxTableEmpty } from './table-empty';
import { FxTableHeaderTemplate } from './table-header-template';
import { FxTableRowTemplate } from './table-row-template';
import { FxSortable } from './table-sortable';
import { FxTableSortIcon } from './table-sort-icon';
import { FxTableFilterToggle } from './table-filter-toggle';
import { FxTableFilter } from './table-filter-button';
import { FxTableCheckbox } from './table-checkbox';
import { FxTableHeaderCheckbox } from './table-header-checkbox';
import { FxSelectableRow } from './table-selectable-row';
import { FxRowToggler } from './table-row-toggler';
import { FxColumnEditor } from './table-column-editor';
import { FxEditableCell } from './table-editable-cell';
import { FxReorderableColumn } from './table-reorderable-column';
import { FxCellEditor } from './table-cell-editor';
import { FxCellInput } from './table-cell-input';
import { FxCellOutput } from './table-cell-output';

/**
 * All template-facing table declarables as one standalone import.
 *
 * @example
 * ```ts
 * @Component({ imports: [FX_TABLE] })
 * ```
 */
export const FX_TABLE = [
  FxTable,
  FxTableCell,
  FxTableFilterTemplate,
  FxRowExpansion,
  FxTableCaption,
  FxTableColgroup,
  FxTableEmpty,
  FxTableHeaderTemplate,
  FxTableRowTemplate,
  FxSortable,
  FxTableSortIcon,
  FxTableFilter,
  FxTableFilterToggle,
  FxTableCheckbox,
  FxTableHeaderCheckbox,
  FxSelectableRow,
  FxRowToggler,
  FxEditableCell,
  FxReorderableColumn,
  FxCellEditor,
  FxCellInput,
  FxCellOutput,
  FxColumnEditor,
] as const;

/** NgModule form of `FX_TABLE` for NgModule-based apps (PrimeNG migration: `TableModule` becomes `FxTableModule`). */
@NgModule({ imports: [...FX_TABLE], exports: [...FX_TABLE] })
export class FxTableModule {}
