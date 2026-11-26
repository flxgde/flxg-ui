import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxButton } from '@flxg/ui/button';
import { FxDrawer, FxDrawerFooter, FxDrawerPosition } from '@flxg/ui/drawer';
import { FxInput } from '@flxg/ui/input';
import { FxSelect } from '@flxg/ui/select';
import { SC_DOC } from '../../shared';
import { DRAWER_API, DRAWER_CODE } from './drawer-page.examples';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, FxButton, FxDrawer, FxDrawerFooter, FxInput, FxSelect],
  templateUrl: './drawer-page.html',
})
export default class DrawerPage {
  protected readonly positions: FxDrawerPosition[] = ['left', 'right', 'top', 'bottom', 'full'];
  protected readonly position = signal<FxDrawerPosition>('left');
  protected readonly positionOpen = signal(false);
  protected readonly formOpen = signal(false);
  protected readonly modelessOpen = signal(false);
  protected readonly groups = ['Family', 'Friends', 'Work'];
  protected readonly code = DRAWER_CODE;
  protected readonly api = DRAWER_API;

  protected show(position: FxDrawerPosition): void {
    this.position.set(position);
    this.positionOpen.set(true);
  }
}
