import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxButton } from '@flxgde/ui/button';
import { FX_DIALOG } from '@flxgde/ui/dialog';
import { FxInput } from '@flxgde/ui/input';

@Component({
  selector: 'sc-dialog-inline-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FX_DIALOG, FxButton, FxInput],
  template: `
    <button fxButton variant="outlined" (click)="open.set(true)">Open inline dialog</button>
    <span class="text-sm text-fx-fg-muted">visible: {{ open() }}</span>
    <fx-inline-dialog [(visible)]="open" header="Edit user" width="28rem">
      <ng-template fxDialogContent>
        <label class="flex flex-col gap-1.5 text-sm">
          Name
          <input fxInput fluid value="Ada Lovelace" />
        </label>
      </ng-template>
      <div fxDialogFooter>
        <button fxButton variant="text" severity="secondary" (click)="open.set(false)">
          Close
        </button>
      </div>
    </fx-inline-dialog>
  `,
})
export class DialogInlineExample {
  protected readonly open = signal(false);
}
