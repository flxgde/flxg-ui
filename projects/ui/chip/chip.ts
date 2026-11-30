import { ChangeDetectionStrategy, Component, booleanAttribute, input, output } from '@angular/core';
import { injectFxConfig } from '@flxgde/ui';

/** Classes for `[animate.leave]` on a chip that the parent removes in `@for` / `@if`. */
export const FX_CHIP_LEAVE = 'opacity-0 scale-90';

/**
 * Compact element for a value, a filter or a selection. The chip never hides itself – the parent
 * removes the item from its data on `removed`.
 *
 * With `removable` a × button emits `removed` (mouse only, the chip is no tab stop). Without `[animate.leave]` it disappears
 * instantly; the chip itself carries the transition.
 *
 * ```html
 * @for (tag of tags(); track tag) {
 *   <fx-chip [label]="tag" removable [animate.leave]="chipLeave" (removed)="remove(tag)" />
 * }
 * ```
 *
 * with `protected readonly chipLeave = FX_CHIP_LEAVE;` in the component class.
 *
 * CSS variables: `--fx-chip-radius`.
 */
@Component({
  selector: 'fx-chip',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class:
      'inline-flex items-center gap-2 rounded-[var(--fx-chip-radius,1rem)] bg-fx-bg-emphasis px-3 py-1 text-sm text-fx-fg align-middle transition-[opacity,scale] duration-fx ease-fx-in',
  },
  templateUrl: './chip.html',
})
export class FxChip {
  protected readonly config = injectFxConfig();

  /** Text, alternatively projected content (put an icon in front of it). */
  readonly label = input<string>();
  readonly image = input<string>();
  readonly removable = input(false, { transform: booleanAttribute });
  /** The remove button was clicked. */
  readonly removed = output();

  protected remove(): void {
    if (this.removable()) this.removed.emit();
  }
}
