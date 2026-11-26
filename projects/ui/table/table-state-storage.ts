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

/** Reads a stored state; missing, invalid or non-object values give `undefined`. Never throws. */
export function readTableState(
  storage: Storage | undefined,
  key: string,
): FxTableState | undefined {
  try {
    const parsed: unknown = JSON.parse(storage?.getItem(key) ?? 'null');
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as FxTableState)
      : undefined;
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
