import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FxButton } from '@flxg/ui/button';
import { ScCodeBlock } from '../../shared/code-block';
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
        {{ copied() ? 'Copied ✓' : 'Copy' }}
      </button>
    } @else {
      <p class="m-0 text-sm text-fx-fg-muted">
        Nothing changed yet. Edit a token above; only changed tokens are exported.
      </p>
    }
  `,
})
export class ScThemeExport {
  private readonly overrides = inject(ScThemeOverrides);
  protected readonly copied = signal(false);
  protected readonly css = computed(() => themeCss(this.overrides.light(), this.overrides.dark()));

  protected async copy(css: string): Promise<void> {
    await navigator.clipboard.writeText(css);
    this.copied.set(true);
    setTimeout(() => this.copied.set(false), 1500);
  }
}
