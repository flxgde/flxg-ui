import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FxSortOrder } from './table-sort';

/** Sort indicator of a sortable header: two arrows, the active direction is highlighted. Decorative. */
@Component({
  selector: 'fx-table-sort-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-flex shrink-0', 'aria-hidden': 'true' },
  template: `
    <svg class="size-3.5" viewBox="0 0 16 16" fill="none">
      <path d="M8 2.5 4.5 6.5h7z" fill="currentColor" [class.opacity-30]="order() !== 1" />
      <path d="M8 13.5 4.5 9.5h7z" fill="currentColor" [class.opacity-30]="order() !== -1" />
    </svg>
  `,
})
export class FxTableSortIcon {
  /** Current order of the column; `undefined` when it is not sorted. */
  readonly order = input<FxSortOrder>();
}
