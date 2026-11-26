import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NAV, NavItem } from '../navigation';

/** Grouped navigation links; shared by the sidebar and the phone drawer. */
@Component({
  selector: 'sc-sidebar-content',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive],
  host: { class: 'flex min-h-full flex-col gap-6' },
  templateUrl: './sidebar-content.html',
})
export class SidebarContent {
  protected readonly groups = Object.entries(
    NAV.reduce<Record<string, NavItem[]>>((acc, item) => {
      (acc[item.group] ??= []).push(item);
      return acc;
    }, {}),
  ).map(([name, items]) => ({ name, items }));
}
