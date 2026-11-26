import { NgModule } from '@angular/core';
import { FxTabs } from './tabs';
import { FxTablist } from './tablist';
import { FxTab } from './tab';
import { FxTabpanels } from './tabpanels';
import { FxTabpanel } from './tabpanel';
import { FxTabContent } from './tab-content';

/**
 * All template-facing tabs declarables as one standalone import.
 *
 * @example
 * ```ts
 * @Component({ imports: [FX_TABS] })
 * ```
 */
export const FX_TABS = [FxTabs, FxTablist, FxTab, FxTabpanels, FxTabpanel, FxTabContent] as const;

/** NgModule form of `FX_TABS` for NgModule-based apps (PrimeNG migration: `TabsModule` becomes `FxTabsModule`). */
@NgModule({ imports: [...FX_TABS], exports: [...FX_TABS] })
export class FxTabsModule {}
