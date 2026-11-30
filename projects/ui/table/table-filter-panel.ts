import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { injectFxConfig } from '@flxgde/ui';
import { FxButton } from '@flxgde/ui/button';
import { injectTable } from './table-api';
import { FxTableFilterField } from './table-filter-field';
import { countLabel } from './table-filter-label';
import {
  FILTER_PANEL,
  FILTER_PANEL_BODY,
  FILTER_PANEL_FOOTER,
  FILTER_PANEL_HEADER,
  FILTER_PANEL_LABEL,
  FILTER_PANEL_TITLE,
} from './table-filter-panel.styles';

/** Screen readers hear the result count only after it stopped changing for this long (typing in a filter). */
const ANNOUNCE_DELAY_MS = 500;

/**
 * All filters of the table in one panel over the left edge of the table (not a viewport overlay, not modal):
 * a section per filterable column, "Clear all" and a footer button with the live number of results.
 * `fx-table` renders it while `filterPanelOpen` is true (panel mode); Escape closes it and focus returns to the
 * toggle button, unless an overlay inside the panel (select, popover) is open: that one consumes Escape first.
 * Focus moves into the panel only when a user action opened it, and after "Clear all" (which disables itself).
 *
 * CSS variables: `--fx-filter-panel-width` (default `20rem`), `--fx-filter-panel-min-height` (default `22rem`).
 */
@Component({
  selector: 'fx-table-filter-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxButton, FxTableFilterField],
  host: {
    role: 'region',
    '[class]': 'styles.panel',
    '[id]': 'table.filterPanelId()',
    '[attr.aria-label]': 'labels.filters',
    '(keydown.escape)': 'escape($event)',
  },
  templateUrl: './table-filter-panel.html',
})
export class FxTableFilterPanel {
  protected readonly table = injectTable();
  protected readonly labels = injectFxConfig().labels;
  protected readonly styles = {
    panel: FILTER_PANEL,
    header: FILTER_PANEL_HEADER,
    title: FILTER_PANEL_TITLE,
    body: FILTER_PANEL_BODY,
    label: FILTER_PANEL_LABEL,
    footer: FILTER_PANEL_FOOTER,
  };
  private readonly body = viewChild.required<ElementRef<HTMLElement>>('body');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly resultsText = computed(() =>
    countLabel(this.table.resultCount(), this.labels.showResultsOne, this.labels.showResults),
  );
  /** The text of the polite status region: follows `resultsText` after a pause. */
  protected readonly status = signal(this.resultsText());

  constructor() {
    afterNextRender(() => {
      if (!this.table.takeFilterFocusRequest()) return;
      this.focusFirst();
    });
    effect((onCleanup) => {
      const text = this.resultsText();
      if (text === untracked(this.status)) return;
      const timer = setTimeout(() => this.status.set(text), ANNOUNCE_DELAY_MS);
      onCleanup(() => clearTimeout(timer));
    });
  }

  /** "Clear all" disables itself: focus moves into the panel so Escape keeps working. */
  protected clearAll(): void {
    this.table.clearFilters();
    this.focusFirst();
  }

  private focusFirst(): void {
    this.body()
      .nativeElement.querySelector<HTMLElement>('input, button, select, textarea, [tabindex="0"]')
      ?.focus();
  }

  protected escape(event: Event): void {
    if (event.defaultPrevented || this.overlayOpen()) return;
    event.stopPropagation();
    this.table.closeFilters({ restoreFocus: true });
  }

  /** A control of the panel with an open overlay (select list, popover, ...): the overlay consumes Escape first. */
  private overlayOpen(): boolean {
    return !!this.host.nativeElement.querySelector('[aria-expanded="true"]');
  }
}
