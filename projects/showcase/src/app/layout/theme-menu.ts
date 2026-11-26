import {
  ChangeDetectionStrategy,
  Component,
  afterNextRender,
  inject,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { FxButton } from '@flxg/ui/button';
import { FxConfirm } from '@flxg/ui/confirm';
import { FxOptionTemplate } from '@flxg/ui/listbox';
import { FxPopover } from '@flxg/ui/popover';
import { FxSelectButton } from '@flxg/ui/select-button';
import { FxToggle } from '@flxg/ui/toggle';
import { ScThemeOverrides } from '../pages/theme-designer/theme-overrides';
import { ThemeHandover } from '../theme-handover';
import { PRESET_PRIMARY, PRIMARY_PRESETS, THEME_PRESETS } from '../theme-presets';
import { ThemeService } from '../theme.service';
import { ThemeMenuState } from './theme-menu-state';

/** Popover with the live theme controls (preset, dark mode, accent, radius); loaded lazily by `TopBar`. */
@Component({
  selector: 'sc-theme-menu',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxButton, FxPopover, FxSelectButton, FxOptionTemplate, FxToggle],
  templateUrl: './theme-menu.html',
})
export class ThemeMenu {
  protected readonly theme = inject(ThemeService);
  protected readonly state = inject(ThemeMenuState);
  protected readonly themePresets = THEME_PRESETS;
  protected readonly accents = PRIMARY_PRESETS;
  protected readonly overrides = inject(ScThemeOverrides);
  private readonly confirmation = inject(FxConfirm);
  private readonly router = inject(Router);
  private readonly handover = inject(ThemeHandover);
  private readonly popover = viewChild.required(FxPopover);

  constructor() {
    afterNextRender(() => this.state.register(this.popover()));
  }

  protected swatch(label: string): string {
    const mode = this.theme.dark() ? 'dark' : 'light';
    if (label === PRIMARY_PRESETS[0].label)
      return PRESET_PRIMARY[this.theme.preset()][+(mode === 'dark')];
    return PRIMARY_PRESETS.find((x) => x.label === label)?.[mode].primary ?? 'transparent';
  }

  protected async customize(): Promise<void> {
    this.popover().close();
    await this.handover.customize();
  }

  protected async resetOverrides(): Promise<void> {
    const ok = await this.confirmation.confirm({
      header: 'Reset designer overrides?',
      message: 'All token overrides of the theme designer are removed.',
      acceptLabel: 'Reset',
      severity: 'danger',
    });
    if (ok) this.overrides.resetAll();
  }

  protected openDesigner(): void {
    this.popover().close();
    void this.router.navigateByUrl('/theme-designer');
  }
}
