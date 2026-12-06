import { Directive, booleanAttribute, computed, input, signal } from '@angular/core';
import { injectFxConfig } from '@flxgde/ui';
import { FxTableColumn } from './column';
import { defaultGlobalFields, isFilterActive, filterRows } from './table-filter';
import { FxPageEvent } from './table-paginator';
import { clampFirst } from './table-page';
import { FxTableCustomSort, nextSortMeta, sortRows } from './table-sort';
import { FxTableSource } from './table-source';
import { FxSortMode, FxTableState, sortMetaOf, withSortMeta } from './table-state';

/**
 * State and the filter, sort, page pipeline of `FxTable`; the view lives in `FxTable`.
 *
 * Base class of `FxTable` – not for direct use, may change in any release.
 */
@Directive()
export abstract class FxTableData<T> extends FxTableSource<T> {
  protected readonly config = injectFxConfig();

  /** Column definitions of config mode. */
  readonly columns = input<readonly FxTableColumn<T>[]>([]);
  /**
   * `single`: one sorted column. `multiple`: ctrl / meta click adds columns, a plain click sorts by that column only
   * (see `additiveSort`).
   */
  readonly sortMode = input<FxSortMode>('single');
  /**
   * With `sortMode="multiple"`, every click / Enter / Space on a sortable header adds or cycles the column as if ctrl
   * / meta were pressed (for touch devices). No effect with `sortMode="single"`.
   */
  readonly additiveSort = input(false, { transform: booleanAttribute });
  /** A third click on a sorted column removes the sort instead of starting over with ascending. */
  readonly removableSort = input(false, { transform: booleanAttribute });
  /** Sorts empty values (`null`, `undefined`, `NaN`) last in both directions. Default: like PrimeNG (first when ascending). */
  readonly emptyLast = input(false, { transform: booleanAttribute });
  /** Replaces the built-in comparison, see `FxTableCustomSort`. */
  readonly customSort = input<FxTableCustomSort<T>>();
  /** Choices of the rows-per-page select; without it the select is hidden. */
  readonly rowsPerPageOptions = input<readonly number[]>();
  /**
   * Fields searched by the global filter (`state.globalFilter`). Default: the `columns` (without selection and
   * expansion columns); without `columns` (template mode) all primitive properties of a row. Object values are skipped.
   */
  readonly globalFilterFields = input<readonly string[]>();
  /** Overrides `labels.paginatorReport` (e.g. `Showing {first} to {last} of {totalRecords}`). */
  readonly reportTemplate = input<string>();
  /** Shows the report next to the page buttons (PrimeNG: `showCurrentPageReport`). */
  readonly showPageReport = input(true, { transform: booleanAttribute });

  protected readonly reportText = computed(() =>
    this.showPageReport()
      ? (this.reportTemplate() ?? this.config.labels.paginatorReport)
      : undefined,
  );
  // `equal`: a page click rewrites `state`, but must not re-filter and re-sort every row
  protected readonly sortMeta = computed(() => sortMetaOf(this.state(), this.sortMode()), {
    equal: (a, b) =>
      a.length === b.length && a.every((m, i) => m.field === b[i].field && m.order === b[i].order),
  });
  private readonly filterState = computed(
    () => ({ filters: this.state()?.filters, globalFilter: this.state()?.globalFilter }),
    { equal: (a, b) => a.filters === b.filters && a.globalFilter === b.globalFilter },
  );
  private readonly collator = computed(() => new Intl.Collator(this.config.locale));
  /** Columns registered by `fx-table-filter` (template mode); they only carry the filter definition. */
  private readonly filterColumns = signal<readonly FxTableColumn<T>[]>([]);
  /** Columns with a filter: `columns` plus the ones registered by `fx-table-filter`. */
  protected readonly filterable = computed(() => {
    const own = this.columns();
    return [...own, ...this.filterColumns().filter((c) => !own.some((o) => o.field === c.field))];
  });
  private readonly filtered = computed(() => {
    if (this.lazy()) return this.value();
    const { filters, globalFilter } = this.filterState();
    const fields = this.globalFilterFields() ?? defaultGlobalFields(this.columns());
    return filterRows(
      this.value(),
      this.filterable(),
      filters,
      globalFilter,
      fields,
      this.config.locale,
    );
  });
  /** All rows after filtering and sorting (every page). */
  protected readonly sorted = computed<readonly T[]>(() => {
    const sort = this.sortMeta();
    const rows = this.filtered();
    if (this.lazy() || !sort.length) return rows;
    return (
      this.customSort()?.(rows, sort) ?? sortRows(rows, sort, this.collator(), this.emptyLast())
    );
  });
  /** Number of records after filtering (all pages). */
  protected readonly total = computed(() =>
    this.lazy() ? (this.totalRecords() ?? this.value().length) : this.sorted().length,
  );
  /** `state.first`, kept on an existing page when the result shrinks (not clamped in lazy mode). */
  protected readonly first = computed(() =>
    this.lazy()
      ? (this.state()?.first ?? 0)
      : clampFirst(this.state()?.first ?? 0, this.total(), this.pageSize()),
  );
  /** The rows of the current page. */
  protected readonly pageRows = computed<readonly T[]>(() => {
    const size = this.pageSize();
    if (this.lazy()) return this.value();
    return size ? this.sorted().slice(this.first(), this.first() + size) : this.sorted();
  });

  protected toggleSort(field: string, event: Pick<MouseEvent, 'ctrlKey' | 'metaKey'>): void {
    const mode = this.sortMode();
    const next = nextSortMeta(this.sortMeta(), field, {
      additive: mode === 'multiple' && (this.additiveSort() || event.ctrlKey || event.metaKey),
      removable: this.removableSort(),
    });
    this.state.update((state) => this.toFirstPage(withSortMeta(state, next, mode)));
  }

  /** Makes a filter definition known to the pipeline; returns the function that removes it again. */
  protected registerFilterColumn(column: FxTableColumn<T>): () => void {
    this.filterColumns.update((list) => [...list, column]);
    return () => this.filterColumns.update((list) => list.filter((c) => c !== column));
  }

  /** Sets the filter of a column; an empty value removes it. Starts over on the first page. */
  protected setFilter(field: string, value: unknown): void {
    this.state.update((state) => {
      const filters = { ...state?.filters };
      const column = this.filterable().find((c) => c.field === field);
      if (isFilterActive(value, column)) filters[field] = value;
      else delete filters[field];
      return this.toFirstPage({ ...state, filters });
    });
  }

  /** Sets the text of the global filter (like PrimeNG's `filterGlobal`), e.g. from your own search input. */
  filterGlobal(text: string | null): void {
    this.state.update((state) =>
      this.toFirstPage({ ...state, globalFilter: text?.trim() || undefined }),
    );
  }

  protected setPage(page: FxPageEvent): void {
    this.rows.set(page.rows);
    this.state.update((state) => ({ ...state, first: page.first, rows: page.rows }));
  }

  /** A changed sort or filter starts over on the first page (only when the state tracks the page). */
  protected toFirstPage(state: FxTableState): FxTableState {
    return state.first ? { ...state, first: 0 } : state;
  }
}
