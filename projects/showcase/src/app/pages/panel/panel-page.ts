import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxButton } from '@flxg/ui/button';
import { FxPanel, FxPanelActions, FxPanelHeader } from '@flxg/ui/panel';
import { SC_DOC } from '../../shared';
import { PANEL_CODE, PANEL_API } from './panel-page.examples';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, FxPanel, FxPanelHeader, FxPanelActions, FxButton],
  templateUrl: './panel-page.html',
})
export default class PanelPage {
  protected readonly collapsed = signal(false);

  protected readonly code = PANEL_CODE;

  protected readonly api = PANEL_API;
}
