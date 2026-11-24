import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FxButton } from '@flxg/ui/button';
import { FxDialogFooter, FxDialogLayout, FxDialogRef, injectDialogData } from '@flxg/ui/dialog';
import { FxInput } from '@flxg/ui/input';

export interface User {
  name: string;
}

/** Showcase-only: example dialog component. */
@Component({
  selector: 'sc-edit-user-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxDialogLayout, FxDialogFooter, FxButton, FxInput],
  template: `
    <fx-dialog header="Edit user">
      <label class="flex flex-col gap-1.5 text-sm">
        Name
        <input fxInput fluid [value]="name()" (input)="name.set($any($event.target).value)" />
      </label>
      <div fxDialogFooter>
        <button fxButton variant="text" severity="secondary" (click)="ref.close()">Cancel</button>
        <button fxButton (click)="ref.close({ name: name() })">Save</button>
      </div>
    </fx-dialog>
  `,
})
export class EditUserDialog {
  protected readonly ref = inject<FxDialogRef<User>>(FxDialogRef);
  protected readonly name = signal(injectDialogData<User>().name);
}
