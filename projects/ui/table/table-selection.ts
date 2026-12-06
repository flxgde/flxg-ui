import { Directive, booleanAttribute, computed, input, model } from '@angular/core';
import {
  isSelected,
  selectedLookup,
  toggleValue,
  TABLE_ROW_SELECTABLE,
  TABLE_ROW_SELECTED,
} from '@flxgde/ui/private';
import { FxTableFilterDisplay } from './table-filter-display';
import { fromInteractive, hasTextSelectionIn } from './table-interactive';
import { FxSelectionMode } from './table.types';

/**
 * Row selection of `FxTable`, derived from the `selection` value (no extra state).
 *
 * Base class of `FxTable` – not for direct use, may change in any release.
 */
@Directive()
export abstract class FxTableSelection<T> extends FxTableFilterDisplay<T> {
  /** Enables selection; without it clicks do nothing and no `aria-selected` is set. */
  readonly selectionMode = input<FxSelectionMode>();
  /**
   * The selected row (`single`) or rows (`multiple`, an array), two-way. Rows are compared with `dataKey`, so
   * re-fetched objects stay selected; the selection also persists across pages and filters.
   */
  // `any` so a `signal<User[]>` binds without casts (like PrimeNG's `selection`).
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  readonly selection = model<any>();
  /** Identifying (dotted) property of a row, used for selection and `expandedRowKeys`. */
  readonly dataKey = input<string>();
  /**
   * A click on a row toggles it, and so do Enter / Space on the focused row. The row is only focusable
   * (`tabindex="0"`) when there is no `type: 'selection'` column, whose checkbox is the focus target then.
   * Turn off for checkbox-only selection.
   */
  readonly selectOnRowClick = input(true, { transform: booleanAttribute });

  protected readonly rowClickable = computed(
    () => !!this.selectionMode() && this.selectOnRowClick(),
  );
  protected readonly hasSelectionColumn = computed(() =>
    this.columns().some((column) => column.type === 'selection'),
  );
  /** Rows get `tabindex="0"` only without a selection column (one tab stop per row). */
  protected readonly rowFocusable = computed(
    () => this.rowClickable() && !this.hasSelectionColumn(),
  );
  /** State of the select-all checkbox: over all rows of the filtered result, not just the page. */
  protected readonly allState = computed(() => {
    const rows = this.sorted();
    const selected = this.selectedTest();
    const count = rows.filter(selected).length;
    return {
      checked: rows.length > 0 && count === rows.length,
      indeterminate: count > 0 && count < rows.length,
      empty: rows.length === 0,
    };
  });

  /** Classes of a selectable row (hover, selected); empty without `selectionMode`. */
  protected rowStateClass(row: unknown): string {
    if (!this.selectionMode()) return '';
    if (this.isRowSelected(row)) {
      return TABLE_ROW_SELECTED + (this.rowClickable() ? ' cursor-pointer' : '');
    }
    return this.rowClickable() ? TABLE_ROW_SELECTABLE : '';
  }

  /** Membership test over the current selection, built once per selection change. */
  private readonly selectedTest = computed((): ((row: unknown) => boolean) => {
    const selection = this.selection();
    if (this.selectionMode() === 'multiple') {
      return selectedLookup(Array.isArray(selection) ? selection : [], this.dataKey());
    }
    return (row) => isSelected(selection, row, false, this.dataKey());
  });

  protected isRowSelected(row: unknown): boolean {
    return this.selectedTest()(row);
  }

  protected toggleRow(row: unknown): void {
    const key = this.dataKey();
    if (this.selectionMode() === 'multiple') {
      const current = this.selection();
      this.selection.set(toggleValue(Array.isArray(current) ? current : [], row, key));
    } else {
      this.selection.set(this.isRowSelected(row) ? null : row);
    }
  }

  /** Selects every row of the filtered result, or deselects them when all are selected (other rows stay). */
  protected toggleAll(): void {
    const current: unknown[] = Array.isArray(this.selection()) ? this.selection() : [];
    const rows = this.sorted();
    const inRows = selectedLookup(rows, this.dataKey());
    this.selection.set(
      this.allState().checked
        ? current.filter((item) => !inRows(item))
        : [...current, ...rows.filter((row) => !this.isRowSelected(row))],
    );
  }

  protected onRowClick(event: MouseEvent, row: unknown): void {
    const target = event.currentTarget as HTMLElement;
    if (this.rowClickable() && !fromInteractive(event) && !hasTextSelectionIn(target)) {
      this.toggleRow(row);
    }
  }

  protected onRowKey(event: KeyboardEvent, row: unknown): void {
    if (!this.rowClickable() || event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.toggleRow(row);
    }
  }
}
