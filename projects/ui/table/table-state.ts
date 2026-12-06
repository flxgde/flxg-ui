import { FxSortMeta, FxSortOrder } from './table-sort';

/**
 * State of the table, two-way bound with `[(state)]`.
 * Sorting is stored in `sortField` + `sortOrder` (`sortMode="single"`) or `multiSort` (`sortMode="multiple"`).
 */
export interface FxTableState {
  /** Index of the first row of the current page (after filtering and sorting). */
  first?: number;
  /** Page size; wins over the `rows` input. */
  rows?: number;
  /**
   * Active column filters by column `field`; empty values are removed. Values restored from `stateStorage` are
   * raw JSON (a `Date` comes back as an ISO string), so custom `filterFn`s must accept that. Replace the object to
   * change filters, do not mutate it: the table re-filters only when the reference changes.
   */
  filters?: Record<string, unknown>;
  /** Text of the global filter, see `FxTable.globalFilterFields`. */
  globalFilter?: string;
  sortField?: string;
  sortOrder?: FxSortOrder;
  /** Sort columns in priority order (`multiSortMeta` in PrimeNG). */
  multiSort?: FxSortMeta[];
  /**
   * Column `field`s in display order, set by `reorderableColumns`. Fields that are no longer columns are ignored,
   * new columns are appended; selection and expansion columns keep their position.
   */
  columnOrder?: string[];
}

export type FxSortMode = 'single' | 'multiple';

/** The active sort columns of `state` for the given mode. */
export function sortMetaOf(
  state: FxTableState | undefined,
  mode: FxSortMode,
): readonly FxSortMeta[] {
  if (mode === 'multiple') return state?.multiSort ?? [];
  return state?.sortField && state.sortOrder
    ? [{ field: state.sortField, order: state.sortOrder }]
    : [];
}

/** `state` with the sort columns replaced; the fields of the other mode are cleared. */
export function withSortMeta(
  state: FxTableState | undefined,
  sort: FxSortMeta[],
  mode: FxSortMode,
): FxTableState {
  return mode === 'multiple'
    ? { ...state, multiSort: sort, sortField: undefined, sortOrder: undefined }
    : { ...state, sortField: sort[0]?.field, sortOrder: sort[0]?.order, multiSort: undefined };
}

/** Payload of `lazyLoad`: the state with `first` always set and `rows` = page size (`undefined` without paging). */
export type FxTableLazyLoadEvent = FxTableState & { first: number; rows: number | undefined };
