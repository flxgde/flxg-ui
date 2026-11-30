import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxMessage } from '@flxgde/ui/message';

@Component({
  selector: 'sc-message-closable-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxMessage],
  template: `
    <div class="flex w-full flex-col gap-2">
      <fx-message severity="warn" closable>Closable</fx-message>
      <fx-message severity="info" [life]="5000">Hides itself after 5 s</fx-message>
    </div>
  `,
})
export class MessageClosableExample {}
