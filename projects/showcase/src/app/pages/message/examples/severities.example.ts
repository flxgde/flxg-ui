import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxMessage } from '@flxgde/ui/message';

@Component({
  selector: 'sc-message-severities-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxMessage],
  template: `
    <div class="flex w-full flex-col gap-2">
      @for (s of severities; track s) {
        <fx-message [severity]="s">{{ s }} message</fx-message>
      }
    </div>
  `,
})
export class MessageSeveritiesExample {
  protected readonly severities = [
    'primary',
    'secondary',
    'success',
    'info',
    'warn',
    'danger',
  ] as const;
}
