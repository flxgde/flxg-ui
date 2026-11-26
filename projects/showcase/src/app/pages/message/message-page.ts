import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SC_DOC } from '../../shared';
import { MESSAGE_API } from './message-page.api';
import { MessageClosableExample } from './examples/closable.example';
import { MessageErrorExample } from './examples/error.example';
import { MessageIconExample } from './examples/icon.example';
import { MessageSeveritiesExample } from './examples/severities.example';
import { MessageVariantsExample } from './examples/variants.example';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SC_DOC,
    MessageSeveritiesExample,
    MessageVariantsExample,
    MessageErrorExample,
    MessageClosableExample,
    MessageIconExample,
  ],
  templateUrl: './message-page.html',
})
export default class MessagePage {
  protected readonly api = MESSAGE_API;
}
