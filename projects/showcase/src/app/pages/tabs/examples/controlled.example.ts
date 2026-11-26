import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxButton } from '@flxg/ui/button';
import { FxTab, FxTabpanel, FxTabpanels, FxTablist, FxTabs } from '@flxg/ui/tabs';

@Component({
  selector: 'sc-tabs-controlled-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxTabs, FxTablist, FxTab, FxTabpanels, FxTabpanel, FxButton],
  template: `
    <div class="flex w-full flex-col gap-3">
      <div class="flex gap-2">
        <button fxButton size="sm" variant="outlined" (click)="controlled.set('profile')">
          Show profile
        </button>
        <button fxButton size="sm" variant="outlined" (click)="controlled.set('security')">
          Show security
        </button>
        <span class="self-center text-sm text-fx-fg-muted">value: {{ controlled() }}</span>
      </div>
      <fx-tabs [(value)]="controlled" selectOnFocus>
        <fx-tablist>
          <fx-tab value="profile">Profile</fx-tab>
          <fx-tab value="security">Security</fx-tab>
        </fx-tablist>
        <fx-tabpanels>
          <fx-tabpanel value="profile"
            ><p class="m-0 text-sm">
              Profile panel. This set uses <code>selectOnFocus</code>.
            </p></fx-tabpanel
          >
          <fx-tabpanel value="security"><p class="m-0 text-sm">Security panel.</p></fx-tabpanel>
        </fx-tabpanels>
      </fx-tabs>
    </div>
  `,
})
export class TabsControlledExample {
  protected readonly controlled = signal<string | number | undefined>('profile');
}
