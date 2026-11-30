import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FxButton } from '@flxgde/ui/button';
import { FxSelectButton } from '@flxgde/ui/select-button';
import { FX_TABS } from '@flxgde/ui/tabs';
import { SC_DOC } from '../../shared';
import { THEME_PRESETS } from '../../theme-presets';
import { ThemeService } from '../../theme.service';
import { ScThemeExport } from './theme-export';
import { ScThemeOverrides } from './theme-overrides';
import { ScThemePreview } from './theme-preview';
import { ScTokenEditor } from './token-editor';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SC_DOC,
    FxButton,
    FxSelectButton,
    FX_TABS,
    ScTokenEditor,
    ScThemePreview,
    ScThemeExport,
  ],
  templateUrl: './theme-designer-page.html',
})
export default class ThemeDesignerPage {
  protected readonly overrides = inject(ScThemeOverrides);
  protected readonly theme = inject(ThemeService);
  protected readonly presets = THEME_PRESETS;
}
