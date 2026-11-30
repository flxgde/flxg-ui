import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxButton } from '@flxgde/ui/button';
import { FxDrawer, FxDrawerPosition } from '@flxgde/ui/drawer';

@Component({
  selector: 'sc-drawer-positions-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxButton, FxDrawer],
  template: `
    @for (p of positions; track p) {
      <button fxButton variant="outlined" (click)="show(p)">{{ p }}</button>
    }
    <fx-drawer [(visible)]="open" [position]="position()" [header]="'Drawer: ' + position()">
      <p class="m-0 text-sm">
        Position: {{ position() }}. Press Escape or click the backdrop to close.
      </p>
    </fx-drawer>
  `,
})
export class DrawerPositionsExample {
  protected readonly positions: FxDrawerPosition[] = ['left', 'right', 'top', 'bottom', 'full'];
  protected readonly position = signal<FxDrawerPosition>('left');
  protected readonly open = signal(false);

  protected show(position: FxDrawerPosition): void {
    this.position.set(position);
    this.open.set(true);
  }
}
