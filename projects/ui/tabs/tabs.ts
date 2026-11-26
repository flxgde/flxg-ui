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
 * `value` is required in practice: without a matching `[(value)]` no panel is shown (nothing is selected
 * automatically). An overflowing tab bar scrolls horizontally.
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
  /**
   * No effect: the tab bar always scrolls horizontally when it overflows.
   * @deprecated Kept so `<p-tabs scrollable>` migrates unchanged (PrimeNG deprecated it too).
   */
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

/**
 * Injective id fragment: the type is part of it (`1` vs `'1'`) and every character other than
 * `[A-Za-z0-9-.!~*'()]` becomes `_` + hex (a literal `_` is escaped too), so different values never collide.
 */
function sanitize(value: FxTabValue): string {
  const encoded = encodeURIComponent(String(value)).replace(/_/g, '%5F').replace(/%/g, '_');
  return `${typeof value === 'number' ? 'n' : 's'}-${encoded}`;
}
