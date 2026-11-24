import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  viewChild,
} from '@angular/core';
import { injectFxConfig } from '@flxg/ui';
import { FxButton } from '@flxg/ui/button';
import { injectTable } from './table-api';
import { FILTER_TOGGLE_BADGE } from './table-filter-panel.styles';

/**
 * The "Filters" button that opens and closes the filter panel, with a badge showing the number of active filters.
 * `fx-table` renders it itself with `filterDisplay="panel"`; use it for your own placement (e.g. in a caption).
 *
 * ```html
 * <ng-template fxTableCaption><fx-table-filter-toggle /></ng-template>
 * ```
 */
@Component({
  selector: 'fx-table-filter-toggle',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxButton],
  host: { class: 'inline-flex', '(keydown.escape)': 'close($event)' },
  template: `
    <button
      #button
      fxButton
      variant="outlined"
      severity="secondary"
      size="sm"
      [attr.aria-expanded]="table.filterPanelOpen()"
      [attr.aria-controls]="table.filterPanelOpen() ? table.filterPanelId() : null"
      (click)="table.toggleFilters()"
    >
      <svg class="size-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path
          d="M2.5 3h11L9.5 8v4.5l-3 1.5V8z"
          stroke="currentColor"
          stroke-width="1.4"
          stroke-linejoin="round"
        />
      </svg>
      {{ labels.filters }}
      @if (table.activeFilterCount(); as count) {
        <span [class]="badge" aria-hidden="true">{{ count }}</span>
        <span class="sr-only">{{ labels.activeFilters.replace('{0}', '' + count) }}</span>
      }
    </button>
  `,
})
export class FxTableFilterToggle {
  protected readonly table = injectTable();
  protected readonly labels = injectFxConfig().labels;
  protected readonly badge = FILTER_TOGGLE_BADGE;
  private readonly button = viewChild.required('button', { read: ElementRef });

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() =>
      destroyRef.onDestroy(this.table.registerFilterToggle(this.button().nativeElement)),
    );
  }

  protected close(event: Event): void {
    if (!this.table.filterPanelOpen()) return;
    event.stopPropagation();
    this.table.closeFilters();
  }
}
