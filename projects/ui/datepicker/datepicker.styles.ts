import { FxSize } from '@flxg/ui';

/** Same look as `fxInput` (copied on purpose, entry points do not share class strings). */
export const DATEPICKER_INPUT =
  'w-full min-w-0 rounded-[var(--fx-input-radius,var(--fx-radius))] border border-(--fx-control-border) ' +
  'bg-(--fx-control-bg) ps-3 text-fx-fg placeholder:text-fx-fg-subtle ' +
  'transition-[border-color,box-shadow] duration-150 outline-none hover:border-fx-fg-subtle focus:border-fx-primary ' +
  'focus:shadow-[0_0_0_var(--fx-ring-width)_var(--fx-ring-color)] ' +
  'disabled:cursor-not-allowed disabled:bg-(--fx-control-disabled-bg) disabled:text-fx-fg-muted disabled:hover:border-(--fx-control-border) ' +
  'aria-invalid:border-fx-danger [.ng-invalid.ng-touched_&]:border-fx-danger';

export const DATEPICKER_INPUT_SIZES: Record<FxSize, string> = {
  sm: 'h-(--fx-control-height-sm) text-sm',
  md: 'h-(--fx-control-height) text-sm',
  lg: 'h-(--fx-control-height-lg) text-base',
};

/** Icon buttons inside the input (calendar, clear). */
export const DATEPICKER_ICON_BUTTON =
  'absolute top-1/2 inline-flex -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-0 ' +
  'bg-transparent p-1 text-fx-fg-muted hover:bg-fx-bg-muted hover:text-fx-fg fx-focus-ring ' +
  'disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent';

/** The calendar loses its own frame inside the popup panel. */
export const DATEPICKER_PANEL =
  'overflow-hidden transition-[opacity,translate] duration-150 starting:-translate-y-1 starting:opacity-0 ' +
  '[&>fx-calendar]:border-0 [&>fx-calendar]:bg-transparent';

export const DATEPICKER_BUTTON_BAR =
  'flex items-center justify-between border-t border-fx-border px-3 py-2';
