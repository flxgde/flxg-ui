import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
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

/** Navigation and live theme controls. */
@Component({
  selector: 'sc-sidebar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive, FxToggle, SearchButton],
  host: {
    class:
      'sticky top-0 flex h-dvh w-64 shrink-0 flex-col gap-6 overflow-y-auto border-r border-fx-border bg-fx-bg-muted p-5',
  },
  templateUrl: './sidebar.html',
})
export class Sidebar {
  protected readonly theme = inject(ThemeService);
  protected readonly presets = PRESETS;
  protected readonly groups = Object.entries(
    NAV.reduce<Record<string, NavItem[]>>((acc, item) => {
      (acc[item.group] ??= []).push(item);
      return acc;
    }, {}),
  ).map(([name, items]) => ({ name, items }));
}
