import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FxButton } from '@flxgde/ui/button';
import { FxConfirm } from '@flxgde/ui/confirm';

@Component({
  selector: 'sc-dialog-confirm-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxButton],
  template: `
    <button fxButton variant="outlined" (click)="ask()">Ask for confirmation</button>
    <span class="text-sm text-fx-fg-muted">Answer: {{ lastAnswer() }}</span>
  `,
})
export class DialogConfirmExample {
  private readonly confirmService = inject(FxConfirm);
  protected readonly lastAnswer = signal('–');

  protected async ask(): Promise<void> {
    const ok = await this.confirmService.confirm({
      header: 'Apply changes?',
      message: 'Settings take effect immediately.',
    });
    this.lastAnswer.set(ok ? 'accepted' : 'rejected');
  }
}
