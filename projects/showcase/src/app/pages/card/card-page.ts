import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SC_DOC } from '../../shared';
import { CARD_API } from './card-page.api';
import { CardBasicExample } from './examples/basic.example';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, CardBasicExample],
  templateUrl: './card-page.html',
})
export default class CardPage {
  protected readonly api = CARD_API;
}
