import { ChangeDetectionStrategy, Component, booleanAttribute, input, output } from '@angular/core';
import { injectFxConfig } from '@flxg/ui';

/**
 * Compact element for a value, a filter or a selection. The chip never hides itself – the parent
 * removes the item from its data on `removed`.
 *
 * With `removable` a × button emits `removed` (mouse only, the chip is no tab stop). For a leave animation put
 * `animate.leave="opacity-0 scale-90"` on the chip in your `@for` (the chip itself has the transition).
 *
 * ```html
 * @for (tag of tags(); track tag) {
 *   <fx-chip [label]="tag" removable (removed)="remove(tag)" />
 * }
 * ```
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
