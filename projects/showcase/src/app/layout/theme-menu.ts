import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  untracked,
  viewChild,
} from '@angular/core';
import { FxOptionTemplate } from '@flxg/ui/listbox';
import { FxPopover } from '@flxg/ui/popover';
import { FxSelectButton } from '@flxg/ui/select-button';
import { FxToggle } from '@flxg/ui/toggle';
import { PRIMARY_PRESETS, THEME_PRESETS } from '../theme-presets';
import { ThemeService } from '../theme.service';
import { ThemeMenuState } from './theme-menu-state';

/** Popover with the live theme controls (preset, dark mode, accent, radius); loaded lazily by `TopBar`. */
@Component({
  selector: 'sc-theme-menu',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxPopover, FxSelectButton, FxOptionTemplate, FxToggle],
  templateUrl: './theme-menu.html',
})
export class ThemeMenu {
  protected readonly theme = inject(ThemeService);
  protected readonly state = inject(ThemeMenuState);
  protected readonly themePresets = THEME_PRESETS;
  protected readonly accents = PRIMARY_PRESETS;
  private readonly popover = viewChild.required(FxPopover);

  constructor() {
    effect(() => {
      const request = this.state.request();
      if (!request) return;
      const popover = this.popover();
      // Untracked: toggling reads and writes the popover's own state, which must not re-trigger this effect.
      untracked(() => {
        popover.toggle(request.origin);
        this.state.isOpen.set(popover.isOpen());
      });
    });
  }

  protected swatch(label: string): string {
    const p = PRIMARY_PRESETS.find((x) => x.label === label);
    return (this.theme.dark() ? p?.dark : p?.light) ?? 'transparent';
  }
}
