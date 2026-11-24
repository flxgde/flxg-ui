import { Directive, booleanAttribute, computed, input, model } from '@angular/core';
import { injectFxConfig } from '@flxg/ui';
import { FxTableColumn } from './column';
import { FxPageEvent } from './table-paginator';
import { clampFirst } from './table-page';
import { FxTableCustomSort, nextSortMeta, sortRows } from './table-sort';
import { FxSortMode, FxTableState, sortMetaOf, withSortMeta } from './table-state';

/** State and the filter, sort, page pipeline of `FxTable`; the view lives in `FxTable`. */
@Directive()
export abstract class FxTableData<T> {
  protected readonly config = injectFxConfig();

  /** The rows. */
  readonly value = input<readonly T[]>([]);
  /** Column definitions of config mode. */
  readonly columns = input<readonly FxTableColumn<T>[]>([]);
  /**
   * Two-way state: paging (`first`, `rows`) and the active sort (`sortField` + `sortOrder`, or `multiSort`).
   */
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
  /** Page size. Setting it shows the paginator; `[(rows)]` follows the rows-per-page select. */
  readonly rows = model<number>();
  /** Choices of the rows-per-page select; without it the select is hidden. */
  readonly rowsPerPageOptions = input<readonly number[]>();
  /** Text of the paginator, e.g. `Showing {first} to {last} of {totalRecords}`; hidden when not set. */
  readonly reportTemplate = input<string>();

  /** `state.rows` wins over the `rows` input; `undefined` = no paging. */
  protected readonly pageSize = computed(() => {
    const size = Math.floor(this.state()?.rows ?? this.rows() ?? 0);
    return size > 0 ? size : undefined;
  });
  protected readonly sortMeta = computed(() => sortMetaOf(this.state(), this.sortMode()));
  private readonly collator = computed(() => new Intl.Collator(this.config.locale));
  private readonly sorted = computed<readonly T[]>(() => {
    const sort = this.sortMeta();
    const rows = this.value();
    if (!sort.length) return rows;
    return (
      this.customSort()?.(rows, sort) ?? sortRows(rows, sort, this.collator(), this.emptyLast())
    );
  });
  /** Number of records after filtering (all pages). */
  protected readonly total = computed(() => this.sorted().length);
  /** `state.first`, kept on an existing page when the result shrinks. */
  protected readonly first = computed(() =>
    clampFirst(this.state()?.first ?? 0, this.total(), this.pageSize()),
  );
  /** The rows of the current page. */
  protected readonly pageRows = computed<readonly T[]>(() => {
    const size = this.pageSize();
    return size ? this.sorted().slice(this.first(), this.first() + size) : this.sorted();
  });

  protected toggleSort(column: FxTableColumn<T>, event: MouseEvent): void {
    const mode = this.sortMode();
    const next = nextSortMeta(this.sortMeta(), column.field, {
      additive: mode === 'multiple' && (event.ctrlKey || event.metaKey),
      removable: this.removableSort(),
    });
    this.state.update((state) => this.toFirstPage(withSortMeta(state, next, mode)));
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
