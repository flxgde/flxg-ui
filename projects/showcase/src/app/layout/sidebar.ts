import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SidebarContent } from './sidebar-content';

/** Navigation column below the top bar from `md` up; phones use the drawer opened from `TopBar`. */
@Component({
  selector: 'sc-sidebar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SidebarContent],
  host: {
    class:
      'sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-64 shrink-0 overflow-y-auto border-r border-fx-border bg-fx-bg-muted p-5 md:block',
  },
  template: `<sc-sidebar-content />`,
})
export class Sidebar {}
