import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxTab, FxTabContent, FxTabpanel, FxTabpanels, FxTablist, FxTabs } from '@flxg/ui/tabs';

@Component({
  selector: 'sc-tabs-nested-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxTabs, FxTablist, FxTab, FxTabpanels, FxTabpanel, FxTabContent],
  template: `
    <fx-tabs value="o1" class="w-full">
      <fx-tablist>
        <fx-tab value="o1">Outer one</fx-tab>
        <fx-tab value="o2">Outer two</fx-tab>
      </fx-tablist>
      <fx-tabpanels>
        <fx-tabpanel value="o1">
          <fx-tabs value="i1">
            <fx-tablist>
              <fx-tab value="i1">Inner one</fx-tab>
              <fx-tab value="i2">Inner two (lazy)</fx-tab>
            </fx-tablist>
            <fx-tabpanels>
              <fx-tabpanel value="i1"><p class="m-0 text-sm">Inner panel one.</p></fx-tabpanel>
              <fx-tabpanel value="i2">
                <ng-template fxTabContent
                  ><p class="m-0 text-sm">Inner lazy content.</p></ng-template
                >
              </fx-tabpanel>
            </fx-tabpanels>
          </fx-tabs>
        </fx-tabpanel>
        <fx-tabpanel value="o2"><p class="m-0 text-sm">Outer panel two.</p></fx-tabpanel>
      </fx-tabpanels>
    </fx-tabs>
  `,
})
export class TabsNestedExample {}
