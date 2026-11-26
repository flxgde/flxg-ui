import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxButton } from '@flxg/ui/button';
import { FxTab, FxTabContent, FxTabpanel, FxTabpanels, FxTablist, FxTabs } from '@flxg/ui/tabs';
import { SC_DOC } from '../../shared';
import { TABS_API, TABS_CODE } from './tabs-page.examples';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, FxButton, FxTabs, FxTablist, FxTab, FxTabpanels, FxTabpanel, FxTabContent],
  templateUrl: './tabs-page.html',
})
export default class TabsPage {
  protected readonly controlled = signal<string | number | undefined>('profile');
  protected readonly manyTabs = Array.from({ length: 24 }, (_, i) => `Tab ${i + 1}`);
  protected readonly code = TABS_CODE;
  protected readonly api = TABS_API;
}
