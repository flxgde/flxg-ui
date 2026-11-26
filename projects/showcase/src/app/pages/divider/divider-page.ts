import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SC_DOC } from '../../shared';
import { DIVIDER_API } from './divider-page.api';
import { DividerBasicExample } from './examples/basic.example';
import { DividerContentExample } from './examples/content.example';
import { DividerVerticalExample } from './examples/vertical.example';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, DividerBasicExample, DividerContentExample, DividerVerticalExample],
  templateUrl: './divider-page.html',
})
export default class DividerPage {
  protected readonly api = DIVIDER_API;
}
