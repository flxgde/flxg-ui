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
  selector: 'sc-locked-user-dialog',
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
export class LockedUserDialog {
  protected readonly ref = inject<FxDialogRef<User>>(FxDialogRef);
  protected readonly name = signal(injectDialogData<User>().name);
}

@Component({
  selector: 'sc-dialog-disable-close-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxButton],
  template: `
    <button fxButton variant="outlined" severity="secondary" (click)="edit()">Open</button>
    <span class="text-sm text-fx-fg-muted">Name: {{ user().name }}</span>
  `,
})
export class DialogDisableCloseExample {
  private readonly dialog = inject(FxDialog);
  protected readonly user = signal<User>({ name: 'Ada Lovelace' });

  protected async edit(): Promise<void> {
    const ref = this.dialog.open<LockedUserDialog, User, User>(LockedUserDialog, {
      data: this.user(),
      disableClose: true,
    });
    const result = await ref.closed;
    if (result) this.user.set(result);
  }
}
