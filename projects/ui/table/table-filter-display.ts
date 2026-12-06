import { Directive, computed, model, input } from '@angular/core';
import { injectId } from '@flxgde/ui';
import { FxTableColumn } from './column';
import { FxTableColumnOrder } from './table-column-reorder';
import { isFilterActive } from './table-filter';
import { FILTER_PANEL_HOST, FILTER_PANEL_HOST_OPEN } from './table-filter-panel.styles';

/** How the column filters are shown: a popover per column header or one panel over the table. */
export type FxFilterDisplay = 'menu' | 'panel';

/**
 * Filter panel state of `FxTable`: display mode, open flag, active filter count and the toggle button to focus.
 *
 * Base class of `FxTable` – not for direct use, may change in any release.
 */
@Directive()
export abstract class FxTableFilterDisplay<T> extends FxTableColumnOrder<T> {
  /**
   * `menu`: a funnel with a popover in every filterable column header. `panel`: no funnels, a "Filters" button
   * opens one panel with all filters over the left edge of the table.
   */
  readonly filterDisplay = input<FxFilterDisplay>('menu');
  /** Whether the filter panel is open (two-way); also `openFilters()` / `closeFilters()`. */
  readonly filterPanelOpen = model(false);

  protected readonly filterPanelId = injectId('table-filters');
  protected readonly panelMode = computed(() => this.filterDisplay() === 'panel');
  /** The filterable columns the panel lists. */
  protected readonly panelColumns = computed<readonly FxTableColumn<T>[]>(() =>
    this.filterable().filter((column) => column.filter),
  );
  /** Number of columns with an active filter. */
  protected readonly activeFilterCount = computed(() => {
    const filters = this.state()?.filters;
    // the same columns the pipeline filters by, also those without a `filter` control
    return this.filterable().filter((column) => isFilterActive(filters?.[column.field], column))
      .length;
  });
  /** The panel exists only in panel mode (a leftover `filterPanelOpen` is ignored in menu mode). */
  protected readonly panelVisible = computed(() => this.panelMode() && this.filterPanelOpen());
  protected readonly panelHostClass = computed(() =>
    this.panelVisible() ? FILTER_PANEL_HOST_OPEN : FILTER_PANEL_HOST,
  );
  private toggle?: HTMLElement;
  /** Set by the user-action paths so only they move focus into the panel. */
  private focusPanelOnOpen = false;

  /** Opens the filter panel and moves focus into it. */
  openFilters(): void {
    this.focusPanelOnOpen = this.panelMode() && !this.filterPanelOpen();
    this.filterPanelOpen.set(true);
  }

  /** Closes the filter panel; `restoreFocus` moves focus back to the "Filters" button. */
  closeFilters(options?: { restoreFocus?: boolean }): void {
    this.filterPanelOpen.set(false);
    if (options?.restoreFocus) this.toggle?.focus();
  }

  protected toggleFilters(): void {
    if (this.filterPanelOpen()) this.closeFilters();
    else this.openFilters();
  }

  /** True once after the panel was opened by a user action; consumed by the panel to focus its first control. */
  protected takeFilterFocusRequest(): boolean {
    const requested = this.focusPanelOnOpen;
    this.focusPanelOnOpen = false;
    return requested;
  }

  /** Removes every column filter (the global filter stays). */
  protected clearFilters(): void {
    this.state.update((state) => this.toFirstPage({ ...state, filters: {} }));
  }

  protected registerFilterToggle(element: HTMLElement): () => void {
    this.toggle = element;
    return () => {
      if (this.toggle === element) this.toggle = undefined;
    };
  }
}
