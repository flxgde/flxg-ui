import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxTab, FxTabpanel, FxTabpanels, FxTablist, FxTabs } from '@flxg/ui/tabs';

@Component({
  selector: 'sc-tabs-basic-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxTabs, FxTablist, FxTab, FxTabpanels, FxTabpanel],
  template: `
    <fx-tabs value="profile" class="w-full">
      <fx-tablist>
        <fx-tab value="profile">Profile</fx-tab>
        <fx-tab value="security">Security</fx-tab>
        <fx-tab value="billing">Billing</fx-tab>
      </fx-tablist>
      <fx-tabpanels>
        <fx-tabpanel value="profile"><p class="m-0 text-sm">Name, avatar and bio.</p></fx-tabpanel>
        <fx-tabpanel value="security"
          ><p class="m-0 text-sm">Password and sessions.</p></fx-tabpanel
        >
        <fx-tabpanel value="billing"><p class="m-0 text-sm">Plan and invoices.</p></fx-tabpanel>
      </fx-tabpanels>
    </fx-tabs>
  `,
})
export class TabsBasicExample {}
