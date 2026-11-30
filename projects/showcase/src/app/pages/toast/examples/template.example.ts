import { ChangeDetectionStrategy, Component, TemplateRef, inject, viewChild } from '@angular/core';
import { FxButton } from '@flxgde/ui/button';
import { FxToast, FxToastTemplateContext } from '@flxgde/ui/toast';

@Component({
  selector: 'sc-toast-template-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxButton],
  template: `
    <ng-template #undoTemplate let-message let-dismiss="dismiss">
      <div class="flex items-center gap-3">
        <span
          class="grid size-8 shrink-0 place-items-center rounded-full bg-fx-bg-emphasis font-semibold"
          aria-hidden="true"
        >
          {{ message.data.initials }}
        </span>
        <div class="min-w-0 flex-1">
          <div class="font-semibold">{{ message.data.name }} was archived</div>
          <div class="text-fx-fg-muted">{{ message.data.detail }}</div>
        </div>
        <button fxButton variant="text" size="sm" (click)="dismiss()">Undo</button>
      </div>
    </ng-template>
    <button fxButton variant="outlined" (click)="open()">Toast with custom content</button>
  `,
})
export class ToastTemplateExample {
  protected readonly toast = inject(FxToast);
  private readonly undoTemplate =
    viewChild.required<TemplateRef<FxToastTemplateContext>>('undoTemplate');

  protected open(): void {
    this.toast.info('Ada Lovelace was archived', undefined, {
      template: this.undoTemplate(),
      data: { name: 'Ada Lovelace', initials: 'AL', detail: 'Moved to the archive.' },
    });
  }
}
