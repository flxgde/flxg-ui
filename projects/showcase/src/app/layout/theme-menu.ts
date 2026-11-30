import {
  ChangeDetectionStrategy,
  Component,
  afterNextRender,
  inject,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { FxButton } from '@flxgde/ui/button';
import { FxConfirm } from '@flxgde/ui/confirm';
import { FxOptionTemplate } from '@flxgde/ui/listbox';
import { FxPopover } from '@flxgde/ui/popover';
import { FxSelectButton } from '@flxgde/ui/select-button';
import { FxToggle } from '@flxgde/ui/toggle';
import { ScThemeOverrides } from '../pages/theme-designer/theme-overrides';
import { ThemeHandover } from '../theme-handover';
import { PRIMARY_PRESETS, THEME_PRESETS } from '../theme-presets';
import { ThemeService } from '../theme.service';
import { ThemeMenuState } from './theme-menu-state';

/** Popover with the live theme controls (preset, dark mode, accent, radius); loaded lazily by `TopBar`. */
@Component({
  selector: 'sc-theme-menu',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Only the popover's overlay is visible; the host must not become an item of the top bar's flex row (gap).
  host: { class: 'hidden' },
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

  protected designerNotice(): string {
    const count = this.overrides.count();
    const preset = this.overrides.preset();
    const differs = preset !== this.theme.preset();
    const tokens = `${count} ${count === 1 ? 'override' : 'overrides'}`;
    if (count > 0)
      return differs ? `Theme designer: ${preset} preset, ${tokens}` : `Theme designer: ${tokens}`;
    return `The designer edits its own copy of the tokens, starting from the ${preset} preset`;
  }

  protected swatch(label: string): string {
    const mode = this.theme.dark() ? 'dark' : 'light';
    return PRIMARY_PRESETS.find((x) => x.label === label)?.[mode].primary ?? 'transparent';
  }

  protected async customize(): Promise<void> {
    this.popover().close();
    await this.handover.customize();
  }

  protected async resetOverrides(): Promise<void> {
    const ok = await this.confirmation.confirm({
      header: 'Reset theme designer?',
      message: `All token overrides of the theme designer are removed and its base preset is set to ${this.theme.preset()}.`,
      acceptLabel: 'Reset',
      severity: 'danger',
    });
    if (ok) this.overrides.resetAll(this.theme.preset());
  }

  protected openDesigner(): void {
    this.popover().close();
    void this.router.navigateByUrl('/theme-designer');
  }
}
