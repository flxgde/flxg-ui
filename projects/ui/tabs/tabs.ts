import { ChangeDetectionStrategy, Component, booleanAttribute, input, model } from '@angular/core';
import { injectId } from '@flxg/ui';
import { FX_TABS, FxTabValue, FxTabsContext } from './tabs.tokens';

/**
 * Root of a tab set, the `<p-tabs>` replacement. The active tab is identified by its `value`, tabs and
 * panels are matched by value and can sit in any wrapper element.
 *
 * ```html
 * <fx-tabs [(value)]="tab">
 *   <fx-tablist>
 *     <fx-tab value="a">First</fx-tab>
 *     <fx-tab value="b" disabled>Second</fx-tab>
 *   </fx-tablist>
 *   <fx-tabpanels>
 *     <fx-tabpanel value="a">…</fx-tabpanel>
 *     <fx-tabpanel value="b"><ng-template fxTabContent>lazy</ng-template></fx-tabpanel>
 *   </fx-tabpanels>
 * </fx-tabs>
 * ```
 *
 * Arrow keys move the focus, Enter / Space (or a click) select. With `selectOnFocus` the focus selects.
 *
 * CSS variables: `--fx-tabs-gap`.
 */
@Component({
  selector: 'fx-tabs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: FX_TABS, useExisting: FxTabs }],
  host: { class: 'block' },
  template: '<ng-content />',
})
export class FxTabs implements FxTabsContext {
  private readonly baseId = injectId('tabs');

  /** Value of the active tab, two-way. */
  readonly value = model<FxTabValue | undefined>(undefined);
  /** Arrow keys select the focused tab (default: manual activation, Enter / Space select). */
  readonly selectOnFocus = input(false, { transform: booleanAttribute });
  /** Tabs that do not fit scroll horizontally; the active tab is scrolled into view. */
  readonly scrollable = input(false, { transform: booleanAttribute });

  select(value: FxTabValue): void {
    this.value.set(value);
  }

  tabId(value: FxTabValue): string {
    return `${this.baseId}-tab-${sanitize(value)}`;
  }

  panelId(value: FxTabValue): string {
    return `${this.baseId}-panel-${sanitize(value)}`;
  }
}

function sanitize(value: FxTabValue): string {
  return String(value).replace(/\W/g, '_');
}
