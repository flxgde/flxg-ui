import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Content container.
 *
 * ```html
 * <fx-card header="Profile" subheader="Your details">
 *   …
 *   <div fxCardFooter><button fxButton>Save</button></div>
 * </fx-card>
 * ```
 *
 * CSS variables: `--fx-card-radius`, `--fx-card-padding`, `--fx-card-bg`.
 */
@Component({
  selector: 'fx-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class:
      'flex flex-col gap-[var(--fx-card-padding,1.25rem)] p-[var(--fx-card-padding,1.25rem)] rounded-[var(--fx-card-radius,var(--fx-radius-lg))] border border-fx-surface-border bg-[var(--fx-card-bg,var(--fx-bg))] text-fx-fg shadow-fx',
  },
  templateUrl: './card.html',
})
export class FxCard {
  readonly header = input<string>();
  readonly subheader = input<string>();
}
