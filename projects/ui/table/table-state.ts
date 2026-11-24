import { FxSortMeta, FxSortOrder } from './table-sort';

/**
 * State of the table, two-way bound with `[(state)]`. Later steps add filters and the global filter.
 * Sorting is stored in `sortField` + `sortOrder` (`sortMode="single"`) or `multiSort` (`sortMode="multiple"`).
 */
export interface FxTableState {
  /** Index of the first row of the current page (after filtering and sorting). */
  first?: number;
  /** Page size; wins over the `rows` input. */
  rows?: number;
  sortField?: string;
  sortOrder?: FxSortOrder;
  /** Sort columns in priority order (`multiSortMeta` in PrimeNG). */
  multiSort?: FxSortMeta[];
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
