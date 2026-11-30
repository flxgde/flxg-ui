import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { injectFxConfig } from '@flxgde/ui';
import { FxInput } from '@flxgde/ui/input';

/**
 * Hour and minute fields (24 h) of `fx-calendar` / `fx-datepicker`. Arrow keys step and wrap around.
 * @internal
 */
@Component({
  selector: 'fx-calendar-time',
  imports: [FxInput],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex items-center gap-1' },
  templateUrl: './calendar-time.html',
})
export class FxCalendarTime {
  protected readonly labels = injectFxConfig().labels;

  readonly value = input<Date | null>(null);
  /** The new hour (0–23) and minute (0–59). */
  readonly timeChange = output<{ hour: number; minute: number }>();

  protected readonly hour = computed(() => this.value()?.getHours() ?? 0);
  protected readonly minute = computed(() => this.value()?.getMinutes() ?? 0);

  protected pad(value: number): string {
    return String(value).padStart(2, '0');
  }

  protected step(event: KeyboardEvent, field: 'hour' | 'minute'): void {
    const delta = event.key === 'ArrowUp' ? 1 : event.key === 'ArrowDown' ? -1 : 0;
    if (delta) {
      event.preventDefault();
      // Count from the typed text: it is only committed on `change`, which arrow keys do not trigger.
      const input = event.target as HTMLInputElement;
      const typed = this.parse(field, input.value);
      // Write back like `set()`: when the result equals the model, the binding does not update the field.
      input.value = this.pad(this.emit(field, (typed ?? this[field]()) + delta));
    }
  }

  /** The text as a number clamped to the field's range, `null` when it is not a number. */
  private parse(field: 'hour' | 'minute', text: string): number | null {
    const parsed = parseInt(text, 10);
    return Number.isNaN(parsed) ? null : Math.min(Math.max(parsed, 0), field === 'hour' ? 23 : 59);
  }

  protected set(field: 'hour' | 'minute', event: Event): void {
    const input = event.target as HTMLInputElement;
    // Reset the field when the typed text is not a number.
    const value = this.parse(field, input.value) ?? this[field]();
    // Always write back: an unchanged value emits nothing, so "99" would stay in the field.
    input.value = this.pad(value);
    this.emit(field, value);
  }

  /** Emits the time with `field` set to `raw` (wrapped into its range) and returns the wrapped value. */
  private emit(field: 'hour' | 'minute', raw: number): number {
    const size = field === 'hour' ? 24 : 60;
    const next = {
      hour: this.hour(),
      minute: this.minute(),
      [field]: ((raw % size) + size) % size,
    };
    this.timeChange.emit(next);
    return next[field];
  }
}
