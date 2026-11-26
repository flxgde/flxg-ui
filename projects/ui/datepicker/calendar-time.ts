import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { injectFxConfig } from '@flxg/ui';
import { FxInput } from '@flxg/ui/input';

/**
 * Hour and minute fields (24 h) of `fx-calendar` / `fx-datepicker`. Arrow keys step and wrap around.
 * @internal
 */
@Component({
  selector: 'fx-calendar-time',
  imports: [FxInput],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex items-center gap-1' },
  template: `
    <input
      fxInput
      fxSize="sm"
      type="number"
      class="w-16 text-center"
      min="0"
      max="23"
      [attr.aria-label]="labels.hour"
      [value]="pad(hour())"
      (keydown)="step($event, 'hour')"
      (change)="set('hour', $event)"
    />
    <span aria-hidden="true">:</span>
    <input
      fxInput
      fxSize="sm"
      type="number"
      class="w-16 text-center"
      min="0"
      max="59"
      [attr.aria-label]="labels.minute"
      [value]="pad(minute())"
      (keydown)="step($event, 'minute')"
      (change)="set('minute', $event)"
    />
  `,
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
      this.emit(field, this[field]() + delta);
    }
  }

  protected set(field: 'hour' | 'minute', event: Event): void {
    const input = event.target as HTMLInputElement;
    const parsed = parseInt(input.value, 10);
    // Reset the field when the typed text is not a number.
    if (Number.isNaN(parsed)) {
      input.value = this.pad(this[field]());
    } else {
      this.emit(field, Math.min(Math.max(parsed, 0), field === 'hour' ? 23 : 59));
    }
  }

  private emit(field: 'hour' | 'minute', raw: number): void {
    const size = field === 'hour' ? 24 : 60;
    const next = {
      hour: this.hour(),
      minute: this.minute(),
      [field]: ((raw % size) + size) % size,
    };
    this.timeChange.emit(next);
  }
}
