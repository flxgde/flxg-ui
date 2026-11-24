import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxDivider } from '@flxg/ui/divider';
import { SC_DOC } from '../../shared';
import { DIVIDER_API, DIVIDER_CODE } from './divider-page.examples';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, FxDivider],
  templateUrl: './divider-page.html',
})
export default class DividerPage {
  protected readonly code = DIVIDER_CODE;
  protected readonly api = DIVIDER_API;
}
