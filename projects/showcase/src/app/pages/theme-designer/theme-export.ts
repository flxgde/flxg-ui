import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { FxButton } from '@flxgde/ui/button';
import { ScCodeBlock } from '../../shared/code-block';
import { copyFeedback } from '../../shared/copy-feedback';
import { presetExportHeader } from '../../theme-presets';
import { themeCss } from './theme-css';
import { ScThemeOverrides } from './theme-overrides';

/** The changed tokens as CSS in the shape of `theme.css`, with a copy button. */
@Component({
  selector: 'sc-theme-export',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxButton, ScCodeBlock],
  host: { class: 'flex w-full flex-col gap-2' },
  template: `
    @if (css(); as css) {
      <sc-code-block [code]="css" lang="css" />
      <button fxButton size="sm" variant="outlined" class="self-start" (click)="copy(css)">
        {{ label() }}
      </button>
    } @else {
      <p class="m-0 text-sm text-fx-fg-muted">
        Nothing changed yet. Edit a token above or pick a base preset; only changed tokens are
        exported.
      </p>
    }
  `,
})
export class ScThemeExport {
  private readonly overrides = inject(ScThemeOverrides);
  private readonly feedback = copyFeedback(1500);
  protected readonly label = computed(() => {
    const result = this.feedback.result();
    return result === 'copied' ? 'Copied ✓' : result === 'failed' ? 'Copy failed' : 'Copy';
  });
  protected readonly css = computed(() => {
    const css = themeCss(this.overrides.light(), this.overrides.dark(), this.overrides.shared());
    return [presetExportHeader(this.overrides.preset()), css].filter(Boolean).join('\n\n');
  });

  protected async copy(css: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(css);
      this.feedback.show();
    } catch {
      this.feedback.show('failed');
    }
  }
}
