import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SC_DOC } from '../../shared';
import {
  GETTING_STARTED_INSTALL,
  GETTING_STARTED_STYLES,
  GETTING_STARTED_CONFIG,
  GETTING_STARTED_USAGE,
} from './getting-started-page.examples';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC],
  templateUrl: './getting-started-page.html',
})
export default class GettingStartedPage {
  protected readonly install = GETTING_STARTED_INSTALL;
  protected readonly styles = GETTING_STARTED_STYLES;
  protected readonly config = GETTING_STARTED_CONFIG;
  protected readonly usage = GETTING_STARTED_USAGE;
}
