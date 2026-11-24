import { ChangeDetectionStrategy, Component, booleanAttribute, input, output } from '@angular/core';
import { injectFxConfig } from '@flxg/ui';

/**
 * Compact element for a value, a filter or a selection. The chip never hides itself – the parent
 * removes the item from its data on `removed`.
 *
 * With `removable` the chip is focusable; Delete / Backspace remove it like the button does.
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
      'inline-flex items-center gap-2 rounded-[var(--fx-chip-radius,1rem)] bg-fx-bg-emphasis px-3 py-1 text-sm text-fx-fg align-middle fx-focus-ring',
    '[attr.tabindex]': 'removable() && focusable() ? 0 : null',
    '(keydown.delete)': 'remove()',
    '(keydown.backspace)': 'remove()',
  },
  templateUrl: './chip.html',
})
export class FxChip {
  protected readonly config = injectFxConfig();

  /** Text, alternatively projected content (put an icon in front of it). */
  readonly label = input<string>();
  readonly image = input<string>();
  readonly removable = input(false, { transform: booleanAttribute });
  /** `false` keeps a removable chip out of the tab order (e.g. inside another focusable control). */
  readonly focusable = input(true, { transform: booleanAttribute });
  /** The remove button was used, or Delete / Backspace was pressed on the focused chip. */
  readonly removed = output();

  protected remove(): void {
    if (this.removable()) this.removed.emit();
  }
}
