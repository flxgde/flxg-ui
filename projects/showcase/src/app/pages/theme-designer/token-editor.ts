import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { themePresetAttribute } from '../../theme-presets';
import { ThemeScope } from './theme-css';
import { ScThemeOverrides } from './theme-overrides';
import { THEME_TOKENS, ThemeTokenGroup } from './theme-tokens';
import { ScTokenRow } from './token-row';

/** The token rows of one mode (per-mode tokens) or of both modes at once (`shared`), grouped like `theme.css`. */
@Component({
  selector: 'sc-token-editor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ScTokenRow],
  host: { class: 'block' },
  template: `
    <!-- The probe carries the mode class, so its computed style holds the effective token values. -->
    <div
      #probe
      [class]="scope() === 'dark' ? 'dark' : 'light'"
      [attr.data-fx-theme]="presetAttribute()"
      class="hidden"
      aria-hidden="true"
    ></div>
    @for (group of groups(); track group.title) {
      <h3 class="mt-4 mb-1 text-sm font-semibold">{{ group.title }}</h3>
      @for (token of group.tokens; track token.name) {
        <sc-token-row [token]="token" [scope]="scope()" [probe]="probe" />
      }
    }
  `,
})
export class ScTokenEditor {
  private readonly overrides = inject(ScThemeOverrides);
  readonly scope = input.required<ThemeScope>();
  protected readonly groups = computed<ThemeTokenGroup[]>(() =>
    THEME_TOKENS.map((group) => ({
      ...group,
      tokens: group.tokens.filter((t) => t.perMode === (this.scope() !== 'shared')),
    })).filter((group) => group.tokens.length),
  );
  /** The probe sits in the base preset's scope, so placeholders show the preset's values. */
  protected readonly presetAttribute = computed(() =>
    themePresetAttribute(this.overrides.preset()),
  );
}
