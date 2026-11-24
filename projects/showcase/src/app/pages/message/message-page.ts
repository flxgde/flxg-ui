import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FxInput } from '@flxg/ui/input';
import { FxMessage } from '@flxg/ui/message';
import { SC_DOC } from '../../shared';
import { MESSAGE_API, MESSAGE_CODE } from './message-page.examples';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, FxMessage, FxInput, FormsModule],
  templateUrl: './message-page.html',
})
export default class MessagePage {
  protected readonly severities = [
    'primary',
    'secondary',
    'success',
    'info',
    'warn',
    'danger',
  ] as const;
  protected readonly variants = ['subtle', 'outlined', 'simple'] as const;
  protected readonly name = signal('');

  protected readonly code = MESSAGE_CODE;
  protected readonly api = MESSAGE_API;
}
