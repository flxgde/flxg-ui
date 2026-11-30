import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxButton } from '@flxgde/ui/button';
import { FxDrawer, FxDrawerFooter } from '@flxgde/ui/drawer';
import { FxInput } from '@flxgde/ui/input';
import { FxSelect } from '@flxgde/ui/select';

@Component({
  selector: 'sc-drawer-form-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxButton, FxDrawer, FxDrawerFooter, FxInput, FxSelect],
  template: `
    <button fxButton (click)="open.set(true)">New contact</button>
    <fx-drawer [(visible)]="open" header="New contact" position="right" size="26rem">
      <form class="flex flex-col gap-4">
        <label class="flex flex-col gap-1.5 text-sm">
          Name
          <input fxInput fluid />
        </label>
        <label class="flex flex-col gap-1.5 text-sm">
          Email
          <input fxInput fluid type="email" />
        </label>
        <fx-select [options]="groups" placeholder="Group" />
      </form>
      <div fxDrawerFooter>
        <button fxButton variant="text" severity="secondary" (click)="open.set(false)">
          Cancel
        </button>
        <button fxButton (click)="open.set(false)">Save</button>
      </div>
    </fx-drawer>
  `,
})
export class DrawerFormExample {
  protected readonly open = signal(false);
  protected readonly groups = ['Family', 'Friends', 'Work'];
}
