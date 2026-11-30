import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxMessage } from '@flxgde/ui/message';

@Component({
  selector: 'sc-message-variants-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxMessage],
  template: `
    <div class="flex w-full flex-col gap-2">
      @for (v of variants; track v) {
        <fx-message severity="success" [variant]="v" size="sm">{{ v }} · sm</fx-message>
        <fx-message severity="warn" [variant]="v">{{ v }} · md</fx-message>
        <fx-message severity="danger" [variant]="v" size="lg">{{ v }} · lg</fx-message>
      }
    </div>
  `,
})
export class MessageVariantsExample {
  protected readonly variants = ['subtle', 'outlined', 'simple'] as const;
}
