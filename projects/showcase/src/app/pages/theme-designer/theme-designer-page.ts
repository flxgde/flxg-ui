import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FxButton } from '@flxg/ui/button';
import { FX_TABS } from '@flxg/ui/tabs';
import { SC_DOC } from '../../shared';
import { ScThemeExport } from './theme-export';
import { ScThemeOverrides } from './theme-overrides';
import { ScThemePreview } from './theme-preview';
import { ScTokenEditor } from './token-editor';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, FxButton, FX_TABS, ScTokenEditor, ScThemePreview, ScThemeExport],
  templateUrl: './theme-designer-page.html',
})
export default class ThemeDesignerPage {
  protected readonly overrides = inject(ScThemeOverrides);
  protected readonly mode = signal<string | number | undefined>('light');
}
