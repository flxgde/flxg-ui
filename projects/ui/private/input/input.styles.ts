import { FxSize } from '@flxgde/ui';

/**
 * Base classes of a text field. Public so controls that cannot use the `fxInput` directive (e.g. the datepicker's
 * plain `<input>`) look the same; not meant for app code.
 */
export const INPUT_BASE =
  'min-w-0 rounded-[var(--fx-input-radius,var(--fx-radius))] border border-(--fx-control-border) ' +
  'bg-(--fx-control-bg) px-3 text-fx-fg placeholder:text-fx-fg-subtle [box-shadow:var(--fx-inset-shadow)] ' +
  'transition-[border-color,box-shadow] duration-fx-fast ease-fx outline-none ' +
  'hover:border-fx-fg-subtle focus:border-fx-primary ' +
  'focus:shadow-[0_0_0_var(--fx-ring-width)_var(--fx-ring-color)] ' +
  'disabled:cursor-not-allowed disabled:bg-(--fx-control-disabled-bg) disabled:text-fx-fg-muted disabled:hover:border-(--fx-control-border) ' +
  'read-only:bg-fx-bg-muted ' +
  'aria-invalid:border-fx-danger';

/** Height and font size per `FxSize` (see `INPUT_BASE`). */
export const INPUT_SIZES: Record<FxSize, string> = {
  sm: 'h-(--fx-control-height-sm) text-sm',
  md: 'h-(--fx-control-height) text-sm',
  lg: 'h-(--fx-control-height-lg) text-base',
};

export const INPUT_TEXTAREA_SIZES: Record<FxSize, string> = {
  // `fx-ta-*` markers: the float label positions its resting label per size (field.styles.ts).
  sm: 'fx-ta-sm py-1 text-sm',
  md: 'fx-ta-md py-2 text-sm',
  lg: 'fx-ta-lg py-2.5 text-base',
};
