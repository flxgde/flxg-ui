import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxTab, FxTabpanel, FxTabpanels, FxTablist, FxTabs } from '@flxg/ui/tabs';

@Component({
  selector: 'sc-tabs-disabled-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxTabs, FxTablist, FxTab, FxTabpanels, FxTabpanel],
  template: `
    <fx-tabs value="a" class="w-full">
      <fx-tablist>
        <fx-tab value="a">Available</fx-tab>
        <fx-tab value="b" disabled>Disabled</fx-tab>
        <fx-tab value="c">Also available</fx-tab>
      </fx-tablist>
      <fx-tabpanels>
        <fx-tabpanel value="a"
          ><p class="m-0 text-sm">The arrow keys skip the disabled tab.</p></fx-tabpanel
        >
        <fx-tabpanel value="b"><p class="m-0 text-sm">Never shown.</p></fx-tabpanel>
        <fx-tabpanel value="c"
          ><p class="m-0 text-sm">Reached from "Available" with one arrow key.</p></fx-tabpanel
        >
      </fx-tabpanels>
    </fx-tabs>
  `,
})
export class TabsDisabledExample {}
