import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FX_TABS } from '@flxgde/ui/tabs';

@Component({
  selector: 'sc-tabs-lazy-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FX_TABS],
  template: `
    <fx-tabs value="first" class="w-full">
      <fx-tablist>
        <fx-tab value="first">First</fx-tab>
        <fx-tab value="second">Second (lazy)</fx-tab>
      </fx-tablist>
      <fx-tabpanels>
        <fx-tabpanel value="first">
          <p class="m-0 text-sm">Select the second tab to create its content.</p>
        </fx-tabpanel>
        <fx-tabpanel value="second">
          <ng-template fxTabContent>
            <p class="m-0 text-sm">Created when this tab was first selected, kept afterwards.</p>
          </ng-template>
        </fx-tabpanel>
      </fx-tabpanels>
    </fx-tabs>
  `,
})
export class TabsLazyExample {}
