import { ScCode } from '../../shared';

export const DATEPICKER_CODE = {
  picker: {
    html: `<fx-datepicker placeholder="Date" [(value)]="date" />`,
    ts: `import { FxDatePicker } from '@flxg/ui/datepicker';

// Typing works too: a valid date is taken over on blur / Enter, invalid text sets the field invalid.
protected readonly date = signal<Date | FxDateRange | null>(null);`,
  },
  pickerRange: {
    html: `<fx-datepicker selectionMode="range" placeholder="Period" [(value)]="period" />`,
    ts: `import { FxDateRange } from '@flxg/ui/datepicker';

// null = no value; the popup closes once the end is picked. Typed text: "01/12/2026 - 01/18/2026".
protected readonly period = signal<Date | FxDateRange | null>(null);`,
  },
  pickerTime: {
    html: `<fx-datepicker showTime placeholder="Appointment" [(value)]="appointment" />`,
    ts: `// The popup stays open, the value updates live. 24 h, single selection only.
protected readonly appointment = signal<Date | FxDateRange | null>(null);`,
  },
  pickerFormat: {
    html: `<fx-datepicker dateFormat="dd.mm.yy" placeholder="dd.mm.yyyy" [(value)]="date" />`,
    ts: `// PrimeNG tokens: d, dd, m, mm, y / yy / yyyy. Month and day names (M, MM, D, DD) are not supported.
// Without dateFormat the locale decides: provideFxUi({ locale: 'de-DE' }).`,
  },
  pickerLimits: {
    html: `<fx-datepicker [minDate]="min" [maxDate]="max" [(value)]="date" />`,
    ts: `protected readonly min = new Date(2026, 0, 10);
protected readonly max = new Date(2026, 1, 20);
// Typed dates outside the limits are invalid.`,
  },
  pickerBar: {
    html: `<fx-datepicker showClear showButtonBar [(value)]="date" />`,
    ts: `// showClear: clear button in the input. showButtonBar: "Today" and "Clear" below the calendar.`,
  },
  pickerForms: {
    html: `<fx-datepicker [formControl]="birthday" />
<fx-datepicker [(ngModel)]="date" />
<fx-datepicker [formField]="form.birthday" />`,
    ts: `// Works like every @flxg/ui control: [(value)], ngModel, reactive forms and Signal Forms.
protected readonly birthday = new FormControl<Date | null>(null);`,
  },
  pickerFloat: {
    html: `<fx-float-label variant="on">
  <fx-datepicker inputId="start" [(value)]="date" />
  <label for="start">Start date</label>
</fx-float-label>`,
    ts: `// The label floats up for a value, typed text, focus or an open popup.`,
  },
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
