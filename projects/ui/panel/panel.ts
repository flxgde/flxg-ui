import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, booleanAttribute, input, model } from '@angular/core';
import { injectFxConfig } from '@flxg/ui';
import { injectId } from '@flxg/ui/private';

/**
 * Container with a header, optionally collapsible.
 *
 * ```html
 * <fx-panel header="Filter" toggleable [(collapsed)]="filterCollapsed">…</fx-panel>
 * ```
 *
 * CSS variables: `--fx-panel-radius`, `--fx-panel-header-bg`, `--fx-panel-padding`.
 */
@Component({
  selector: 'fx-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class:
      'block overflow-hidden rounded-[var(--fx-panel-radius,var(--fx-radius-lg))] border border-fx-surface-border bg-fx-bg text-fx-fg',
  },
  imports: [NgTemplateOutlet],
  templateUrl: './panel.html',
})
export class FxPanel {
  protected readonly config = injectFxConfig();
  protected readonly contentId = injectId('panel-content');
  protected readonly headerId = injectId('panel-header');

  readonly header = input<string>();
  readonly toggleable = input(false, { transform: booleanAttribute });
  readonly collapsed = model(false);

  toggle(): void {
    this.collapsed.update((c) => !c);
  }
}
