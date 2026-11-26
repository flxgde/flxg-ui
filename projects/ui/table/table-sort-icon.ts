import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { FX_TABLE_API } from './table-api';
import { FxSortable } from './table-sortable';
import { FxSortOrder } from './table-sort';

/**
 * Sort indicator of a sortable header: two arrows, the active direction is highlighted. Decorative. Inside a
 * `th[fxSortable]` of a custom header it follows that column (PrimeNG: `<p-sortIcon>`); `field` is only needed
 * elsewhere in the table.
 */
@Component({
  selector: 'fx-table-sort-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-flex shrink-0 align-middle', 'aria-hidden': 'true' },
  template: `
    <svg class="size-3.5" viewBox="0 0 16 16" fill="none">
      <path
        d="M8 2.5 4.5 6.5h7z"
        fill="currentColor"
        class="transition-opacity duration-fx ease-fx"
        [class.opacity-30]="current() !== 1"
      />
      <path
        d="M8 13.5 4.5 9.5h7z"
        fill="currentColor"
        class="transition-opacity duration-fx ease-fx"
        [class.opacity-30]="current() !== -1"
      />
    </svg>
  `,
})
export class FxTableSortIcon {
  private readonly table = inject(FX_TABLE_API, { optional: true });
  private readonly sortable = inject(FxSortable, { optional: true });

  /** Current order of the column; `undefined` when it is not sorted. */
  readonly order = input<FxSortOrder>();
  /** Column to follow in template mode; default: the surrounding `th[fxSortable]`. */
  readonly field = input<string>();

  protected readonly current = computed(
    () => this.order() ?? this.table?.sortOrder(this.field() ?? this.sortable?.field() ?? ''),
  );
}
