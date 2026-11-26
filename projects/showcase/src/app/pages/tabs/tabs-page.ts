import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SC_DOC } from '../../shared';
import { TABS_API } from './tabs-page.api';
import { TabsBasicExample } from './examples/basic.example';
import { TabsControlledExample } from './examples/controlled.example';
import { TabsDisabledExample } from './examples/disabled.example';
import { TabsLazyExample } from './examples/lazy.example';
import { TabsNestedExample } from './examples/nested.example';
import { TabsScrollableExample } from './examples/scrollable.example';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SC_DOC,
    TabsBasicExample,
    TabsDisabledExample,
    TabsLazyExample,
    TabsScrollableExample,
    TabsNestedExample,
    TabsControlledExample,
  ],
  templateUrl: './tabs-page.html',
})
export default class TabsPage {
  protected readonly api = TABS_API;
}
