import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
} from '@angular/core';
import { injectFxConfig, injectId } from '@flxgde/ui';
import { FxCalendarCells } from './calendar-cells';
import { FxCalendarDayGrid } from './calendar-day-grid';
import { buildMonthCells, buildYearCells } from './calendar-model';
import { FxCalendarView, navigationState, viewTitle } from './calendar-navigation';
import { FxCalendarSelectionMode, clampDate, pickDay } from './calendar-selection';
import { FxCalendarTime } from './calendar-time';
import * as styles from './calendar.styles';
import { FxDateRange } from './date-range';
import { addMonths, isWithin, startOfDay, withTime } from './date-utils';

/**
 * Inline calendar: day grid, month and year views, keyboard navigation (APG date picker grid), single or range
 * selection. `value` is a `Date` (single) or an `FxDateRange` (range; `end` is `null` while picking).
 *
 * ```html
 * <fx-calendar [(value)]="date" />
 * <fx-calendar selectionMode="range" [(value)]="range" [minDate]="today" />
 * ```
 *
 * CSS variables: `--fx-calendar-width`, `--fx-calendar-radius`.
 */
@Component({
  selector: 'fx-calendar',
  imports: [FxCalendarCells, FxCalendarDayGrid, FxCalendarTime],
  templateUrl: './calendar.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'styles.root' },
})
export class FxCalendar {
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  private readonly config = injectFxConfig();
  private destroyed = false; // a pick can close the popup before the focus moves, see `focusActive`
  /** Last value written by this component; the external-value effect ignores it. */
  private own: unknown = null;
  protected readonly styles: Record<'header' | 'nav' | 'root' | 'time' | 'title', string> = styles;
  protected readonly labels = this.config.labels;
  protected readonly titleId = injectId('calendar-title');
  protected readonly view = signal<FxCalendarView>('day');
  /** The day in the tab order; its month / year / decade is the one on display. */
  protected readonly focused = signal(startOfDay(new Date()));

  /** `Date` for `selectionMode="single"`, `FxDateRange` for `"range"`, `null` without value. */
  readonly value = model<Date | FxDateRange | null>(null);
  /** One day (`value` is a `Date`) or a range of days (`value` is an `FxDateRange`). */
  readonly selectionMode = input<FxCalendarSelectionMode>('single');
  /** Earliest selectable day (inclusive, time ignored); earlier days are disabled. */
  readonly minDate = input<Date | null>(null);
  /** Latest selectable day (inclusive, time ignored); later days are disabled. */
  readonly maxDate = input<Date | null>(null);
  /** `0` = Sunday … `6` = Saturday. Default: `FxConfig.firstDayOfWeek`, then the locale. */
  readonly firstDayOfWeek = input<number | null>(null);
  /** Hour and minute fields below the grid (single selection only). */
  readonly showTime = input(false, { transform: booleanAttribute });
  /** A selection is complete: a day in single mode, the end of the range in range mode. */
  readonly selected = output<Date | FxDateRange>();

  protected readonly single = computed(() => {
    const value = this.value();
    return this.selectionMode() === 'single' && value instanceof Date ? value : null;
  });
  protected readonly range = computed(() => {
    const value = this.value();
    return this.selectionMode() === 'range' && value && !(value instanceof Date) ? value : null;
  });
  private readonly limits = computed(() => ({ min: this.minDate(), max: this.maxDate() }));
  private readonly anchor = computed(() => this.single() ?? this.range()?.start ?? null);
  private readonly titleFormat = new Intl.DateTimeFormat(this.config.locale, {
    month: 'long',
    year: 'numeric',
  });

  protected readonly timeVisible = computed(
    () => this.showTime() && this.selectionMode() === 'single',
  );
  protected readonly months = computed(() =>
    buildMonthCells(this.focused(), this.anchor(), this.limits(), this.config.locale),
  );
  protected readonly years = computed(() =>
    buildYearCells(this.focused(), this.anchor(), this.limits()),
  );
  protected readonly title = computed(() =>
    viewTitle(this.view(), this.focused(), this.titleFormat),
  );
  protected readonly nav = computed(() =>
    navigationState(this.view(), this.focused(), this.limits(), this.labels),
  );

  constructor() {
    inject(DestroyRef).onDestroy(() => (this.destroyed = true));
    effect(() => {
      const value = this.value();
      const date = value instanceof Date ? value : (value?.end ?? value?.start ?? null);
      if (value !== this.own && date && !isNaN(date.getTime())) {
        untracked(() => this.focused.set(clampDate(date, this.limits())));
      }
    });
    // A focused day outside the limits would leave the grid without an enabled tab stop.
    effect(() => {
      const limits = this.limits();
      untracked(() => this.focused.update((day) => clampDate(day, limits)));
    });
  }

  /** Moves the focus into the calendar (the focused day of the day grid). */
  focus(): void {
    this.go(this.focused(), 'day');
  }

  protected shift(direction: -1 | 1): void {
    // Like a click in the grid, but the focus stays on the clicked button.
    this.focused.set(
      clampDate(
        addMonths(this.focused(), direction * { day: 1, month: 12, year: 120 }[this.view()]),
        this.limits(),
      ),
    );
  }

  protected up(): void {
    this.view.set(this.view() === 'day' ? 'month' : 'year');
    this.focusActive();
  }

  protected pickMonth(month: number): void {
    this.go(addMonths(this.focused(), month - this.focused().getMonth()), 'day');
  }

  protected pickYear(year: number): void {
    this.go(addMonths(this.focused(), (year - this.focused().getFullYear()) * 12), 'month');
  }

  /** Keyboard navigation in the month (±1, ±3 months) and year view (±1, ±3 years). */
  protected moveCells(delta: number): void {
    this.go(addMonths(this.focused(), delta * (this.view() === 'year' ? 12 : 1)));
  }

  protected pickDay(date: Date): void {
    if (!isWithin(date, this.minDate(), this.maxDate())) return;
    const time = this.timeVisible() ? this.single() : null;
    const { value, complete } = pickDay(this.selectionMode(), this.range(), date, time);
    this.commit(value, complete);
    this.go(date);
  }

  protected setTime(time: { hour: number; minute: number }): void {
    this.commit(withTime(this.single() ?? this.focused(), time.hour, time.minute), false);
  }

  /** Focuses `date` (kept within the limits) and optionally switches the view. */
  protected go(date: Date, view: FxCalendarView = this.view()): void {
    this.focused.set(clampDate(date, this.limits()));
    this.view.set(view);
    this.focusActive();
  }

  private commit(value: Date | FxDateRange, complete: boolean): void {
    this.own = value;
    this.value.set(value);
    if (complete) {
      this.selected.emit(value);
    }
  }

  private focusActive(): void {
    if (this.destroyed) return; // `afterNextRender` throws NG0911 on a destroyed view
    afterNextRender(
      () => this.element.querySelector<HTMLElement>('button[tabindex="0"]')?.focus(),
      { injector: this.injector },
    );
  }
}
