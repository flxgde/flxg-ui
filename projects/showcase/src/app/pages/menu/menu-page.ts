import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SC_DOC } from '../../shared';
import { MENU_API } from './menu-page.api';
import { MenuBasicExample } from './examples/basic.example';
import { MenuFullExample } from './examples/full.example';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, MenuBasicExample, MenuFullExample],
  templateUrl: './menu-page.html',
})
export default class MenuPage {
  protected readonly api = MENU_API;
}
