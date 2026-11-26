import { ApiRow, ScCode } from '../../shared';

export const DATEPICKER_CODE = {
  single: {
    html: `<fx-calendar [(value)]="date" />`,
    ts: `import { FxCalendar } from '@flxg/ui/datepicker';

protected readonly date = signal<Date | FxDateRange | null>(null);`,
  },
  range: {
    html: `<fx-calendar selectionMode="range" [(value)]="range" />`,
    ts: `import { FxCalendar, FxDateRange } from '@flxg/ui/datepicker';

// null = no value; end is null while only the start is picked.
protected readonly range = signal<Date | FxDateRange | null>(null);

// range.start / range.end replace PrimeNG's value[0] / value[1]`,
  },
  limits: {
    html: `<fx-calendar [minDate]="min" [maxDate]="max" [(value)]="date" />`,
    ts: `protected readonly min = new Date(2026, 0, 10);
protected readonly max = new Date(2026, 1, 20);`,
  },
  time: {
    html: `<fx-calendar showTime [(value)]="dateTime" />`,
    ts: `// A Date with the picked time; days picked later keep it.
protected readonly dateTime = signal<Date | FxDateRange | null>(null);`,
  },
  firstDay: {
    html: `<fx-calendar [firstDayOfWeek]="0" [(value)]="sunday" />
<fx-calendar [firstDayOfWeek]="1" [(value)]="monday" />`,
    ts: `// Global default, 0 = Sunday … 6 = Saturday (without it the locale decides)
provideFxUi({ locale: 'en-US', firstDayOfWeek: 1 });`,
  },
} satisfies Record<string, ScCode>;

export const DATEPICKER_API: ApiRow[] = [
  {
    name: 'fx-calendar [(value)]',
    type: 'Date | FxDateRange | null',
    default: 'null',
    description:
      'A `Date` for `selectionMode="single"`, `{ start, end }` for `"range"` (`end` is `null` while picking). With `showTime` the date carries the time, otherwise it is local midnight.',
  },
  {
    name: 'selectionMode',
    type: "'single' | 'range'",
    default: "'single'",
    description: 'Single day or a range of days.',
  },
  {
    name: 'minDate / maxDate',
    type: 'Date | null',
    default: 'null',
    description: 'Earliest and latest selectable day (inclusive, time ignored).',
  },
  {
    name: 'firstDayOfWeek',
    type: 'number | null',
    default: 'config / locale',
    description: 'First column of the day grid, `0` = Sunday … `6` = Saturday.',
  },
  {
    name: 'showTime',
    type: 'boolean',
    default: 'false',
    description: 'Hour and minute fields below the grid (24 h, single selection only).',
  },
  {
    name: '(selected)',
    type: 'Date | FxDateRange',
    description: 'A selection is complete: a clicked day, or the end of a range.',
  },
  {
    name: 'focus()',
    type: 'method',
    description:
      'Switches to the day view and moves the focus to the focused day (the selected day, else today).',
  },
  {
    name: 'FxConfig.firstDayOfWeek',
    type: 'number',
    default: 'from locale',
    description: 'Global default for `firstDayOfWeek`, via `provideFxUi({ firstDayOfWeek: 1 })`.',
  },
  {
    name: 'labels',
    type: 'FxLabels',
    description:
      '`previousMonth`, `nextMonth`, `previousYear`, `nextYear`, `previousDecade`, `nextDecade`, `hour`, `minute` for screen readers; month and weekday names come from `Intl`.',
  },
  {
    name: '--fx-calendar-width',
    type: 'CSS',
    default: '19rem',
    description: 'Width of the calendar.',
  },
  {
    name: '--fx-calendar-radius',
    type: 'CSS',
    default: '--fx-radius-lg',
    description: 'Corner radius of the calendar frame.',
  },
];
