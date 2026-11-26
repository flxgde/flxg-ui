import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxButton } from '@flxg/ui/button';
import { FxPanel, FxPanelActions, FxPanelHeader } from '@flxg/ui/panel';

@Component({
  selector: 'sc-panel-custom-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxPanel, FxPanelHeader, FxPanelActions, FxButton],
  template: `
    <fx-panel class="w-full">
      <span fxPanelHeader>Users <span class="font-normal text-fx-fg-muted">(12)</span></span>
      <div fxPanelActions>
        <button fxButton size="sm" variant="text" iconOnly aria-label="Refresh">↻</button>
      </div>
      <p class="m-0 text-sm">Static panel without toggle.</p>
    </fx-panel>
  `,
})
export class PanelCustomExample {}
