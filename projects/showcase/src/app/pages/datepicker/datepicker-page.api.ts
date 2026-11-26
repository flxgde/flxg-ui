import { ApiRow } from '../../shared';

export const DATEPICKER_API: ApiRow[] = [
  {
    name: 'fx-datepicker [(value)]',
    type: 'Date | FxDateRange | null',
    default: 'null',
    description:
      'A `Date` (single) or `{ start, end }` (range, `end` is `null` while picking). Invalid typed text leaves `null` and marks the field invalid.',
  },
  {
    name: 'fx-datepicker selectionMode',
    type: "'single' | 'range'",
    default: "'single'",
    description: 'Single day or range; the popup closes after the day / the end is picked.',
  },
  {
    name: 'fx-datepicker dateFormat',
    type: 'string',
    default: 'locale format',
    description: 'PrimeNG tokens `d`, `dd`, `m`, `mm`, `y` / `yy` / `yyyy` and literal separators.',
  },
  {
    name: 'fx-datepicker minDate / maxDate / firstDayOfWeek / showTime',
    type: 'see fx-calendar',
    description: 'Passed to the calendar. Typed dates outside the limits are invalid.',
  },
  {
    name: 'fx-datepicker showClear',
    type: 'boolean',
    default: 'false',
    description: 'Clear button in the input.',
  },
  {
    name: 'fx-datepicker showButtonBar',
    type: 'boolean',
    default: 'false',
    description: '"Today" and "Clear" buttons below the calendar.',
  },
  {
    name: 'fx-datepicker placeholder / inputId / size / fluid',
    type: 'string / string / sm | md | lg / boolean',
    description:
      'Like the other form controls. `inputId` is the id of the text input for `<label for>`.',
  },
  {
    name: 'fx-datepicker keyboard',
    type: 'keys',
    description:
      'ArrowDown (also Alt+ArrowDown) opens the popup, Enter takes the typed text over, Escape closes the popup and returns the focus to the input. Typing never opens it.',
  },
  {
    name: 'labels (datepicker)',
    type: 'FxLabels',
    description: '`chooseDate`, `today`, `clear`, `invalidDate`.',
  },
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
