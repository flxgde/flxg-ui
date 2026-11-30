import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { FxMessage } from '@flxgde/ui/message';
import { FxSelect } from '@flxgde/ui/select';
import { FxTable, FxTableColumn } from '@flxgde/ui/table';
import { FxTag } from '@flxgde/ui/tag';
import { ThemeSample } from '../theming/theme-sample';
import { themePresetAttribute } from '../../theme-presets';
import { ThemeMode } from './theme-css';
import { ScThemeOverrides } from './theme-overrides';

/** Sample components in a light or dark scope; follows the overrides because it uses the real tokens. */
@Component({
  selector: 'sc-theme-preview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ThemeSample, FxMessage, FxSelect, FxTable, FxTag],
  host: {
    '[class]': 'mode()',
    '[attr.data-fx-theme]': 'presetAttribute()',
    class:
      'flex flex-col gap-3 rounded-fx-lg border border-fx-surface-border bg-fx-bg-muted p-4 text-fx-fg',
  },
  template: `
    <strong class="capitalize">{{ mode() }}</strong>
    <sc-theme-sample>Sample</sc-theme-sample>
    <fx-select [options]="['Apple', 'Banana', 'Cherry']" placeholder="Select a fruit" />
    <div class="flex flex-wrap gap-2">
      @for (s of severities; track s) {
        <fx-tag [severity]="s">{{ s }}</fx-tag>
      }
    </div>
    <fx-message severity="info">An info message.</fx-message>
    <fx-message severity="danger">A danger message.</fx-message>
    <fx-table [value]="rows" [columns]="columns" label="Sample table" />
  `,
})
export class ScThemePreview {
  private readonly overrides = inject(ScThemeOverrides);
  readonly mode = input.required<ThemeMode>();
  /** Preset scope on the same element as the mode class (the combination presets support everywhere). */
  protected readonly presetAttribute = computed(() =>
    themePresetAttribute(this.overrides.preset()),
  );
  protected readonly severities = [
    'primary',
    'secondary',
    'success',
    'info',
    'warn',
    'danger',
  ] as const;
  protected readonly rows = [
    { name: 'Ada', role: 'Admin' },
    { name: 'Alan', role: 'Editor' },
    { name: 'Grace', role: 'Editor' },
  ];
  protected readonly columns: FxTableColumn<(typeof this.rows)[number]>[] = [
    { field: 'name', header: 'Name' },
    { field: 'role', header: 'Role' },
  ];
}
