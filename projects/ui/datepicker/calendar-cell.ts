/** One cell of the month or year view of the calendar. */
export interface FxCalendarCell {
  /** 0-based month or full year. */
  value: number;
  label: string;
  ariaLabel?: string;
  selected: boolean;
  disabled: boolean;
  /** The current month / year. */
  current: boolean;
  /** Years of the neighbouring decades. */
  muted?: boolean;
}
