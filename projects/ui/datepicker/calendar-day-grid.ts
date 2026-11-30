import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { injectFxConfig } from '@flxgde/ui';
import { buildDayCells } from './calendar-model';
import * as styles from './calendar.styles';
import { FxDateRange } from './date-range';
import { addDays, addMonths } from './date-utils';
import { injectFirstDayOfWeek } from './week-start';

/**
 * Day grid of `fx-calendar` (`role="grid"`, roving tabindex on the day buttons). Keys only emit the target day,
 * the calendar owns the focused day.
 * @internal
 */
@Component({
  selector: 'fx-calendar-day-grid',
  templateUrl: './calendar-day-grid.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block',
    '(keydown)': 'onKeydown($event)',
    '(keyup)': 'onKeyup($event)',
    '(mouseleave)': 'preview(null)',
  },
})
export class FxCalendarDayGrid {
  private readonly config = injectFxConfig();
  private readonly weekStart = injectFirstDayOfWeek(() => this.firstDayOfWeek());
  private readonly hover = signal<Date | null>(null);
  private readonly dayFormat = new Intl.DateTimeFormat(this.config.locale, { dateStyle: 'full' });
  protected readonly styles: Readonly<
    Record<'day' | 'dayCell' | 'dayOutside' | 'dayText' | 'grid' | 'row' | 'weekday', string>
  > = { ...styles };

  /** The day in the tab order; its month is shown. */
  readonly focused = input.required<Date>();
  readonly firstDayOfWeek = input<number | null>(null);
  readonly single = input<Date | null>(null);
  readonly range = input<FxDateRange | null>(null);
  readonly min = input<Date | null>(null);
  readonly max = input<Date | null>(null);
  /** Range mode: the grid is `aria-multiselectable`. */
  readonly multiple = input(false);
  /** Id of the element that names the grid (the calendar title). */
  readonly labelledBy = input<string | null>(null);
  /** A day was clicked or confirmed with Enter / Space. */
  readonly selected = output<Date>();
  /** Keyboard navigation to this day. */
  readonly move = output<Date>();

  protected readonly weekdays = computed(() => {
    const short = new Intl.DateTimeFormat(this.config.locale, { weekday: 'short' });
    const long = new Intl.DateTimeFormat(this.config.locale, { weekday: 'long' });
    return Array.from({ length: 7 }, (_, i) => {
      const day = new Date(2023, 0, 1 + this.weekStart() + i); // 1 Jan 2023 is a Sunday
      return { short: short.format(day), long: long.format(day) };
    });
  });
  protected readonly weeks = computed(() =>
    buildDayCells(
      this.focused(),
      this.weekStart(),
      { single: this.single(), range: this.range(), hover: this.hover() },
      { min: this.min(), max: this.max() },
      (date) => this.dayFormat.format(date),
    ),
  );

  protected select(date: Date): void {
    this.hover.set(null);
    this.selected.emit(date);
  }

  protected preview(date: Date | null): void {
    this.hover.set(date);
  }

  protected onKeydown(event: KeyboardEvent): void {
    const focused = this.focused();
    const weekday = (focused.getDay() - this.weekStart() + 7) % 7;
    const target = {
      ArrowLeft: () => addDays(focused, -1),
      ArrowRight: () => addDays(focused, 1),
      ArrowUp: () => addDays(focused, -7),
      ArrowDown: () => addDays(focused, 7),
      Home: () => addDays(focused, -weekday),
      End: () => addDays(focused, 6 - weekday),
      PageUp: () => addMonths(focused, event.shiftKey ? -12 : -1),
      PageDown: () => addMonths(focused, event.shiftKey ? 12 : 1),
    }[event.key];
    if (target) {
      event.preventDefault();
      this.hover.set(target());
      this.move.emit(target());
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault(); // select here, the native click would select twice
      this.select(focused);
    }
  }

  protected onKeyup(event: KeyboardEvent): void {
    if (event.key === ' ') {
      event.preventDefault(); // some browsers click a button on Space keyup
    }
  }
}
