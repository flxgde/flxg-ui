import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { injectFxConfig } from '@flxgde/ui';

/**
 * Indeterminate loading indicator. Inherits the current text color; override with
 * `--fx-spinner-color`. Size follows the font size unless `size` is set.
 *
 * ```html
 * <fx-spinner />  <fx-spinner size="2rem" label="Loading data" />
 * ```
 */
@Component({
  selector: 'fx-spinner',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'status',
    class: 'inline-block shrink-0 align-middle text-[color:var(--fx-spinner-color,currentColor)]',
    '[attr.aria-label]': 'label() ?? config.labels.loading',
    '[style.width]': 'size()',
    '[style.height]': 'size()',
  },
  template: `
    <svg class="size-full animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3" opacity="0.25" />
      <path
        d="M22 12a10 10 0 0 0-10-10"
        stroke="currentColor"
        stroke-width="3"
        stroke-linecap="round"
      />
    </svg>
  `,
})
export class FxSpinner {
  protected readonly config = injectFxConfig();

  /** Any CSS length. */
  readonly size = input('1em');
  /** Accessible label, defaults to `labels.loading` from the config. */
  readonly label = input<string>();
}
