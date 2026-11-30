import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxMessage } from '@flxgde/ui/message';

@Component({
  selector: 'sc-message-icon-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxMessage],
  template: `
    <div class="flex w-full flex-col gap-2">
      <fx-message>
        <svg fxMessageIcon class="mt-0.5 size-4 shrink-0" viewBox="0 0 16 16" fill="currentColor">
          <path d="M8 1l2 4.5 5 .5-3.8 3.3 1.2 5L8 11.8 3.6 14.3l1.2-5L1 6l5-.5z" />
        </svg>
        Custom icon
      </fx-message>
      <fx-message [icon]="false">No icon</fx-message>
    </div>
  `,
})
export class MessageIconExample {}
