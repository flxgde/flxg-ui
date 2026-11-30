import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxButton } from '@flxgde/ui/button';
import { FxDrawer } from '@flxgde/ui/drawer';

@Component({
  selector: 'sc-drawer-non-modal-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxButton, FxDrawer],
  template: `
    <button fxButton variant="outlined" (click)="open.set(true)">Open</button>
    <fx-drawer [(visible)]="open" [modal]="false" header="Inspector" position="right">
      <p class="m-0 text-sm">No backdrop here.</p>
    </fx-drawer>
  `,
})
export class DrawerNonModalExample {
  protected readonly open = signal(false);
}
