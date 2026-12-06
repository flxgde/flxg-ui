import { fxDevWarn } from '@flxgde/ui/private';
import {
  Directive,
  OnInit,
  booleanAttribute,
  computed,
  effect,
  input,
  isDevMode,
  model,
  numberAttribute,
  output,
  untracked,
} from '@angular/core';
import { FxTableLazyLoadEvent, FxTableState } from './table-state';
import {
  FxTableStateStorage,
  readTableState,
  tableStorage,
  writeTableState,
} from './table-state-storage';

/**
 * Root of the table data layers: the rows, the state, lazy mode and state storage. In lazy mode `value` is the
 * current page and the table does not filter, sort or page it; it emits `lazyLoad` instead.
 *
 * Base class of `FxTable` – not for direct use, may change in any release.
 */
@Directive()
export abstract class FxTableSource<T> implements OnInit {
  /** The rows. In lazy mode only the current page. */
  readonly value = input<readonly T[]>([]);
  /**
   * Two-way state: paging (`first`, `rows`) and the active sort (`sortField` + `sortOrder`, or `multiSort`).
   */
  readonly state = model<FxTableState>();
  /** Page size. Setting it shows the paginator; `[(rows)]` follows the rows-per-page select. */
  readonly rows = model<number>();
  /**
   * Lazy mode (PrimeNG `lazy`): `value` is the current page, loaded by you on `lazyLoad`. The table does not
   * filter, sort or page it. The header checkbox of a selection column acts on the current page.
   */
  readonly lazy = input(false, { transform: booleanAttribute });
  /**
   * Total number of records in lazy mode (drives the paginator). Set it when paging: without it the total is
   * `value().length`, so the paginator knows only the current page.
   */
  readonly totalRecords = input(undefined, {
    transform: (value: unknown): number | undefined => {
      const n = value == null ? NaN : numberAttribute(value);
      return Number.isNaN(n) ? undefined : n;
    },
  });
  /**
   * Lazy mode: emitted once on init and whenever sort, filter, global filter or page change. Not debounced,
   * debounce in your handler for typing. Cancel or ignore outdated requests yourself.
   */
  readonly lazyLoad = output<FxTableLazyLoadEvent>();
  /**
   * Keeps `state` (not the selection or the expanded rows) in the browser storage under `stateKey` and restores
   * it on init; a stored state wins over a `[state]` binding. Stored as JSON: `Date` filter values come back
   * as ISO strings.
   */
  readonly stateStorage = input<FxTableStateStorage>();
  /**
   * Storage key of `stateStorage`; required when `stateStorage` is set. Changing it restores the state stored
   * under the new key (one `lazyLoad` in lazy mode); without a stored state the current state is kept and
   * stored under the new key. The old key's entry stays untouched.
   */
  readonly stateKey = input<string>();

  /** `state.rows` wins over the `rows` input; `undefined` = no paging. */
  protected readonly pageSize = computed(() => {
    const size = Math.floor(this.state()?.rows ?? this.rows() ?? 0);
    return size > 0 ? size : undefined;
  });
  private readonly lazyEvent = computed<FxTableLazyLoadEvent>(
    // The column order is a view detail: reordering must not reload lazy data.
    () => ({
      ...this.state(),
      columnOrder: undefined,
      first: this.state()?.first ?? 0,
      rows: this.pageSize(),
    }),
    { equal: (a, b) => JSON.stringify(a) === JSON.stringify(b) },
  );
  private storage?: Storage;
  private lastKey?: string;

  constructor() {
    effect(() => {
      const event = this.lazyEvent();
      if (this.lazy()) untracked(() => this.lazyLoad.emit(event));
    });
    if (isDevMode()) {
      let warned = false;
      effect(() => {
        if (warned || !this.lazy() || !this.pageSize() || this.totalRecords() !== undefined) return;
        warned = true;
        fxDevWarn('table', 'set `totalRecords` so the paginator knows the page count.');
      });
    }
    effect(() => {
      const state = this.state();
      const key = this.stateKey();
      if (!key || !this.storage) return;
      untracked(() => {
        const changed = this.lastKey !== undefined && key !== this.lastKey;
        this.lastKey = key;
        const stored = changed ? readTableState(this.storage, key) : undefined;
        if (stored) this.apply(stored);
        else if (state) writeTableState(this.storage, key, state);
      });
    });
  }

  ngOnInit(): void {
    const kind = this.stateStorage();
    if (!kind) return;
    const key = this.stateKey();
    if (!key) {
      fxDevWarn('table', '`stateStorage` needs a `stateKey`; state is not stored.');
      return;
    }
    this.storage = tableStorage(kind);
    const stored = readTableState(this.storage, key);
    this.lastKey = key;
    if (stored) this.apply(stored);
  }

  private apply(stored: FxTableState): void {
    this.state.set(stored);
    if (stored.rows) this.rows.set(stored.rows);
  }
}
