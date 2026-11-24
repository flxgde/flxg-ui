import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxButton } from '@flxg/ui/button';
import { FxCard, FxCardFooter, FxCardHeader } from '@flxg/ui/card';
import { FxTag } from '@flxg/ui/tag';
import { SC_DOC } from '../../shared';
import { CARD_CODE, CARD_API } from './card-page.examples';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, FxCard, FxCardHeader, FxCardFooter, FxButton, FxTag],
  templateUrl: './card-page.html',
})
export default class CardPage {
  protected readonly code = CARD_CODE;

  protected readonly api = CARD_API;
}
