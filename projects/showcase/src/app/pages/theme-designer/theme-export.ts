import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FxButton } from '@flxg/ui/button';
import { ScCodeBlock } from '../../shared/code-block';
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
  private timer: ReturnType<typeof setTimeout> | undefined;
  protected readonly label = signal('Copy');
  protected readonly css = computed(() => {
    const css = themeCss(this.overrides.light(), this.overrides.dark(), this.overrides.shared());
    return [presetExportHeader(this.overrides.preset()), css].filter(Boolean).join('\n\n');
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected async copy(css: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(css);
      this.label.set('Copied ✓');
    } catch {
      this.label.set('Copy failed');
    }
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.label.set('Copy'), 1500);
  }
}
