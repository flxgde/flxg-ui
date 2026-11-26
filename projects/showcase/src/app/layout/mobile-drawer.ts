import { ChangeDetectionStrategy, Component, model } from '@angular/core';
import { FxDrawer } from '@flxg/ui/drawer';
import { SidebarContent } from './sidebar-content';

/** Navigation drawer for phones, loaded lazily by `MobileNav` to keep the drawer code out of the initial bundle. */
@Component({
  selector: 'sc-mobile-drawer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxDrawer, SidebarContent],
  template: `
    <fx-drawer [(visible)]="open" aria-label="Navigation" position="left" size="18rem">
      @if (open()) {
        <sc-sidebar-content hideSearch />
      }
    </fx-drawer>
  `,
})
export class MobileDrawer {
  /** Whether the drawer is open. */
  readonly open = model(false);
}
