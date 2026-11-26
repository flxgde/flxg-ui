import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SidebarContent } from './sidebar-content';

/** Fixed navigation column from `md` up; phones use `MobileNav`. */
@Component({
  selector: 'sc-sidebar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SidebarContent],
  host: {
    class:
      'sticky top-0 hidden h-dvh w-64 shrink-0 overflow-y-auto border-r border-fx-border bg-fx-bg-muted p-5 md:block',
  },
  template: `<sc-sidebar-content />`,
})
export class Sidebar {}
