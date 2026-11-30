import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { FxConfirm } from '@flxgde/ui/confirm';
import { ThemeOverrides } from './pages/theme-designer/theme-css';
import { ScThemeOverrides } from './pages/theme-designer/theme-overrides';
import { PRIMARY_PRESETS, accentTokens, presetAccent, radiusTokens } from './theme-presets';
import { ThemeService } from './theme.service';

/**
 * "Customize in Theme designer": takes the Theme menu selection over into the designer. The preset becomes the
 * designer's base preset, accent becomes designer overrides per mode, the radius a shared override, dark mode picks the opened tab.
 * Afterwards accent and radius of the menu are reset, so the designer overrides are the single source.
 */
@Injectable({ providedIn: 'root' })
export class ThemeHandover {
  private readonly theme = inject(ThemeService);
  private readonly overrides = inject(ScThemeOverrides);
  private readonly confirmation = inject(FxConfirm);
  private readonly router = inject(Router);

  /** Returns false when the user keeps the existing designer overrides. */
  async customize(): Promise<boolean> {
    const presetDiffers = this.overrides.preset() !== this.theme.preset();
    if (this.overrides.changed() || presetDiffers) {
      const replace = await this.confirmation.confirm({
        header: 'Replace designer overrides?',
        message:
          'The theme designer already has a different base preset or edited tokens. They are replaced by the preset, accent and radius selected in the Theme menu.',
        acceptLabel: 'Replace',
        severity: 'danger',
      });
      if (!replace) return false;
    }
    const light: ThemeOverrides = {};
    const dark: ThemeOverrides = {};
    const shared: ThemeOverrides = {};
    const accent = PRIMARY_PRESETS.find((p) => p.label === this.theme.primary());
    if (accent && accent.label !== presetAccent(this.theme.preset())) {
      Object.assign(light, accentTokens(accent, 'light', this.theme.preset()));
      Object.assign(dark, accentTokens(accent, 'dark', this.theme.preset()));
    }
    const radius = this.theme.radius();
    if (radius !== null) {
      Object.assign(shared, radiusTokens(radius));
    }
    this.overrides.replaceAll(this.theme.preset(), light, dark, shared);
    this.overrides.mode.set(this.theme.dark() ? 'dark' : 'light');
    this.theme.primary.set(presetAccent(this.theme.preset()));
    this.theme.radius.set(null);
    await this.router.navigateByUrl('/theme-designer');
    return true;
  }
}
