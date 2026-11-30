import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxBlockUi } from '@flxgde/ui/block-ui';
import { FxButton } from '@flxgde/ui/button';
import { FxInput } from '@flxgde/ui/input';

@Component({
  selector: 'sc-block-ui-content-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxBlockUi, FxButton, FxInput],
  template: `
    <fx-block-ui class="w-full max-w-sm" [blocked]="saving()">
      <div class="flex flex-col gap-3 rounded-fx-lg border border-fx-surface-border p-4">
        <input fxInput fluid placeholder="Name" />
        <button fxButton (click)="run()">Save (2 s)</button>
      </div>
      <span fxBlockUiContent class="text-sm font-semibold">Saving…</span>
    </fx-block-ui>
  `,
})
export class BlockUiContentExample {
  protected readonly saving = signal(false);

  protected run(): void {
    this.saving.set(true);
    setTimeout(() => this.saving.set(false), 2000);
  }
}
