import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FxButton } from '@flxgde/ui/button';
import { FxConfirm } from '@flxgde/ui/confirm';

@Component({
  selector: 'sc-dialog-danger-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxButton],
  template: `
    <button fxButton severity="danger" variant="outlined" (click)="remove()">Delete…</button>
    <span class="text-sm text-fx-fg-muted">Answer: {{ lastAnswer() }}</span>
  `,
})
export class DialogDangerExample {
  private readonly confirmService = inject(FxConfirm);
  protected readonly lastAnswer = signal('–');

  protected async remove(): Promise<void> {
    const ok = await this.confirmService.confirm({
      header: 'Delete entry?',
      message: 'This cannot be undone.',
      severity: 'danger',
      acceptLabel: 'Delete',
    });
    this.lastAnswer.set(ok ? 'accepted' : 'rejected');
  }
}
