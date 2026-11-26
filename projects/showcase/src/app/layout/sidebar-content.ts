import { ChangeDetectionStrategy, Component, booleanAttribute, inject, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { FxToggle } from '@flxg/ui/toggle';
import { NAV, NavItem } from '../navigation';
import { SearchButton } from '../search/search-button';
import { ThemeService } from '../theme.service';

const PRESETS = [
  { label: 'Default', value: '' },
  { label: 'Green', value: 'oklch(0.6 0.15 155)' },
  { label: 'Violet', value: 'oklch(0.55 0.22 300)' },
  { label: 'Orange', value: 'oklch(0.68 0.18 45)' },
  { label: 'Red', value: 'oklch(0.58 0.21 25)' },
];

/** Logo, search, navigation and live theme controls; shared by the sidebar and the phone drawer. */
@Component({
  selector: 'sc-sidebar-content',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive, FxToggle, SearchButton],
  host: { class: 'flex min-h-full flex-col gap-6' },
  templateUrl: './sidebar-content.html',
})
export class SidebarContent {
  /** Hide the search button (the phone drawer has it in the top bar). */
  readonly hideSearch = input(false, { transform: booleanAttribute });
  protected readonly theme = inject(ThemeService);
  protected readonly presets = PRESETS;
  protected readonly groups = Object.entries(
    NAV.reduce<Record<string, NavItem[]>>((acc, item) => {
      (acc[item.group] ??= []).push(item);
      return acc;
    }, {}),
  ).map(([name, items]) => ({ name, items }));
}
