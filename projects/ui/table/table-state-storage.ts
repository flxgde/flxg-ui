import { FxSortMeta, FxSortOrder } from './table-sort';
import { FxTableState } from './table-state';

/** Where `FxTable` keeps its state: `sessionStorage` or `localStorage`. */
export type FxTableStateStorage = 'session' | 'local';

/** The browser storage for `kind`, or `undefined` when unavailable (SSR, blocked by the browser). */
export function tableStorage(kind: FxTableStateStorage): Storage | undefined {
  try {
    return kind === 'local' ? localStorage : sessionStorage;
  } catch {
    return undefined;
  }
}

const isObject = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === 'object' && !Array.isArray(v);
const isCount = (v: unknown, min: number): v is number =>
  typeof v === 'number' && Number.isFinite(v) && v >= min;
const isOrder = (v: unknown): v is FxSortOrder => v === 1 || v === -1;

/** Keeps the valid fields of a parsed value; invalid ones are dropped. */
function sanitizeState(raw: Record<string, unknown>): FxTableState {
  const state: FxTableState = {};
  if (isCount(raw['first'], 0)) state.first = raw['first'];
  if (isCount(raw['rows'], 1)) state.rows = raw['rows'];
  if (typeof raw['sortField'] === 'string') state.sortField = raw['sortField'];
  if (isOrder(raw['sortOrder'])) state.sortOrder = raw['sortOrder'];
  if (Array.isArray(raw['multiSort'])) {
    state.multiSort = raw['multiSort'].filter(
      (m): m is FxSortMeta => isObject(m) && typeof m['field'] === 'string' && isOrder(m['order']),
    );
  }
  if (Array.isArray(raw['columnOrder'])) {
    state.columnOrder = raw['columnOrder'].filter((f): f is string => typeof f === 'string');
  }
  if (isObject(raw['filters'])) state.filters = raw['filters'];
  if (typeof raw['globalFilter'] === 'string') state.globalFilter = raw['globalFilter'];
  return state;
}

/**
 * Reads a stored state; missing, invalid or non-object values give `undefined`, invalid fields are dropped.
 * Never throws.
 */
export function readTableState(
  storage: Storage | undefined,
  key: string,
): FxTableState | undefined {
  try {
    const parsed: unknown = JSON.parse(storage?.getItem(key) ?? 'null');
    return isObject(parsed) ? sanitizeState(parsed) : undefined;
  } catch {
    return undefined;
  }
}

/** Writes the state as JSON (`Date` values become strings). Never throws (quota, private mode). */
export function writeTableState(
  storage: Storage | undefined,
  key: string,
  state: FxTableState,
): void {
  try {
    storage?.setItem(key, JSON.stringify(state));
  } catch {
    // Storage is a convenience: ignore quota and access errors.
  }
}
