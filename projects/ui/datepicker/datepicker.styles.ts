import { INPUT_BASE, INPUT_SIZES } from '@flxg/ui/input';

/**
 * Same look as `fxInput` (its base classes are reused), but a plain `<input>` inside the host instead of the
 * `fxInput` directive: the directive would provide a second `FX_FIELD_CONTROL` next to the datepicker's own. The control
 * is the `fx-datepicker` host, so the form-state border targets the host class (not the input, and not any
 * ancestor: a form / group with `ng-invalid ng-touched` must not turn a valid datepicker red).
 */
export const DATEPICKER_INPUT =
  INPUT_BASE + ' w-full [fx-datepicker.ng-invalid.ng-touched_&]:border-fx-danger';

export const DATEPICKER_INPUT_SIZES = INPUT_SIZES;

/** Icon buttons inside the input (calendar, clear). */
export const DATEPICKER_ICON_BUTTON =
  'absolute top-1/2 inline-flex -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-0 ' +
  'bg-transparent p-1 text-fx-fg-muted hover:bg-fx-bg-muted hover:text-fx-fg fx-focus-ring ' +
  'disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent';

/** The calendar loses its own frame inside the popup panel. */
export const DATEPICKER_PANEL =
  'overflow-hidden transition-[opacity,translate] duration-fx-slow ease-fx-out starting:-translate-y-1 starting:opacity-0 data-leaving:-translate-y-1 data-leaving:opacity-0 ' +
  '[&>fx-calendar]:border-0 [&>fx-calendar]:bg-transparent';

export const DATEPICKER_BUTTON_BAR =
  'flex items-center justify-between border-t border-fx-border px-3 py-2';
