import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { themePresetAttribute } from '../../theme-presets';
import { ThemeMode } from './theme-css';
import { ScThemeOverrides } from './theme-overrides';
import { THEME_TOKENS } from './theme-tokens';
import { ScTokenRow } from './token-row';

/** All token rows of one mode, grouped like `theme.css`. */
@Component({
  selector: 'sc-token-editor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ScTokenRow],
  host: { class: 'block' },
  template: `
    <!-- The probe carries the mode class, so its computed style holds the effective token values. -->
    <div
      #probe
      [class]="mode()"
      [attr.data-fx-theme]="presetAttribute()"
      class="hidden"
      aria-hidden="true"
    ></div>
    @for (group of groups; track group.title) {
      <h3 class="mt-4 mb-1 text-sm font-semibold">{{ group.title }}</h3>
      @for (token of group.tokens; track token.name) {
        <sc-token-row [token]="token" [mode]="mode()" [probe]="probe" />
      }
    }
  `,
})
export class ScTokenEditor {
  private readonly overrides = inject(ScThemeOverrides);
  readonly mode = input.required<ThemeMode>();
  protected readonly groups = THEME_TOKENS;
  /** The probe sits in the base preset's scope, so placeholders show the preset's values. */
  protected readonly presetAttribute = computed(() =>
    themePresetAttribute(this.overrides.preset()),
  );
}
