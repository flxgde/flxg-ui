import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  viewChild,
} from '@angular/core';
import { injectFxConfig } from '@flxg/ui';
import { FxButton } from '@flxg/ui/button';
import { injectTable } from './table-api';
import { FxTableFilterField } from './table-filter-field';
import {
  FILTER_PANEL,
  FILTER_PANEL_BODY,
  FILTER_PANEL_FOOTER,
  FILTER_PANEL_HEADER,
  FILTER_PANEL_LABEL,
  FILTER_PANEL_TITLE,
} from './table-filter-panel.styles';

/**
 * All filters of the table in one panel over the left edge of the table (not a viewport overlay, not modal):
 * a section per filterable column, "Clear all" and a footer button with the live number of results.
 * `fx-table` renders it while `filterPanelOpen` is true; Escape closes it and focus returns to the toggle button.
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

  constructor() {
    afterNextRender(() =>
      this.body()
        .nativeElement.querySelector<HTMLElement>('input, button, select, textarea, [tabindex="0"]')
        ?.focus(),
    );
  }

  protected escape(event: Event): void {
    event.stopPropagation();
    this.table.closeFilters();
    this.table.focusFilterToggle();
  }
}
