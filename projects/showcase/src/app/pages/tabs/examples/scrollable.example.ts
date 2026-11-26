import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxTab, FxTabpanel, FxTabpanels, FxTablist, FxTabs } from '@flxg/ui/tabs';

@Component({
  selector: 'sc-tabs-scrollable-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxTabs, FxTablist, FxTab, FxTabpanels, FxTabpanel],
  template: `
    <fx-tabs value="Tab 1" class="w-full max-w-lg">
      <fx-tablist>
        @for (t of manyTabs; track t) {
          <fx-tab [value]="t">{{ t }}</fx-tab>
        }
      </fx-tablist>
      <fx-tabpanels>
        @for (t of manyTabs; track t) {
          <fx-tabpanel [value]="t"
            ><p class="m-0 text-sm">Content of {{ t }}.</p></fx-tabpanel
          >
        }
      </fx-tabpanels>
    </fx-tabs>
  `,
})
export class TabsScrollableExample {
  protected readonly manyTabs = Array.from({ length: 24 }, (_, i) => `Tab ${i + 1}`);
}
