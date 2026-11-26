import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SC_DOC } from '../../shared';
import { PANEL_API } from './panel-page.api';
import { PanelCustomExample } from './examples/custom.example';
import { PanelToggleExample } from './examples/toggle.example';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, PanelToggleExample, PanelCustomExample],
  templateUrl: './panel-page.html',
})
export default class PanelPage {
  protected readonly api = PANEL_API;
}
