import { Directive, booleanAttribute, computed, input, model } from '@angular/core';
import { fxEquals, isSelected, toggleValue } from '@flxg/ui';
import { FxTableData } from './table-data';

/** `single`: one row, `multiple`: any number of rows. */
export type FxSelectionMode = 'single' | 'multiple';

/**
 * Controls inside a row whose events never toggle it: native controls, ARIA widgets (`fx-select`, `fx-toggle`,
 * `fx-multiselect` render a native `button` with `role` combobox / switch) and anything else in the tab order.
 */
const INTERACTIVE = [
  'a[href]',
  'button',
  'input',
  'select',
  'textarea',
  'label',
  'summary',
  '[contenteditable="true"]',
  '[tabindex]:not([tabindex^="-"])',
  ...[
    'button',
    'checkbox',
    'link',
    'combobox',
    'switch',
    'menuitem',
    'option',
    'radio',
    'slider',
    'textbox',
  ].map((role) => `[role="${role}"]`),
].join(',');

/** Whether the event came from a control inside the row (not from the row itself or plain cell content). */
function fromInteractive(event: Event): boolean {
  const row = event.currentTarget as HTMLElement;
  const hit = (event.target as HTMLElement | null)?.closest?.(INTERACTIVE);
  return !!hit && row.contains(hit) && hit !== row;
}

/** Whether the user has selected text inside the row (a drag ends in a click that must not toggle it). */
function hasTextSelectionIn(row: HTMLElement): boolean {
  const selection = window.getSelection();
  if (!selection || selection.isCollapsed) return false;
  return row.contains(selection.anchorNode) || row.contains(selection.focusNode);
}

/** Row selection of `FxTable`, derived from the `selection` value (no extra state). */
@Directive()
export abstract class FxTableSelection<T> extends FxTableData<T> {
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
    const count = rows.filter((row) => this.isRowSelected(row)).length;
    return {
      checked: rows.length > 0 && count === rows.length,
      indeterminate: count > 0 && count < rows.length,
      empty: rows.length === 0,
    };
  });

  protected isRowSelected(row: unknown): boolean {
    return isSelected(this.selection(), row, this.selectionMode() === 'multiple', this.dataKey());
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
    const key = this.dataKey();
    const current: unknown[] = Array.isArray(this.selection()) ? this.selection() : [];
    const rows = this.sorted();
    this.selection.set(
      this.allState().checked
        ? current.filter((item) => !rows.some((row) => fxEquals(item, row, key)))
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
