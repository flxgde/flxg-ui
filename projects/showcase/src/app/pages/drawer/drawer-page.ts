import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SC_DOC } from '../../shared';
import { DRAWER_API } from './drawer-page.api';
import { DrawerPositionsExample } from './examples/positions.example';
import { DrawerFormExample } from './examples/form.example';
import { DrawerNonModalExample } from './examples/non-modal.example';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, DrawerPositionsExample, DrawerFormExample, DrawerNonModalExample],
  templateUrl: './drawer-page.html',
})
export default class DrawerPage {
  protected readonly api = DRAWER_API;
}
