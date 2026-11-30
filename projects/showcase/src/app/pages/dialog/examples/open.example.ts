import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FxButton } from '@flxgde/ui/button';
import {
  FxDialog,
  FxDialogFooter,
  FxDialogLayout,
  FxDialogRef,
  injectDialogData,
} from '@flxgde/ui/dialog';
import { FxInput } from '@flxgde/ui/input';

interface User {
  name: string;
}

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

@Component({
  selector: 'sc-dialog-open-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxButton],
  template: `
    <button fxButton (click)="edit()">Edit user</button>
    <span class="text-sm text-fx-fg-muted">Name: {{ user().name }}</span>
  `,
})
export class DialogOpenExample {
  private readonly dialog = inject(FxDialog);
  protected readonly user = signal<User>({ name: 'Ada Lovelace' });

  protected async edit(): Promise<void> {
    const ref = this.dialog.open<EditUserDialog, User, User>(EditUserDialog, {
      data: this.user(),
    });
    const result = await ref.closed;
    if (result) this.user.set(result);
  }
}
