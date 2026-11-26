import { FxSize } from '@flxg/ui';

/**
 * Same look as `fxInput` (copied on purpose, entry points do not share class strings). The invalid border targets
 * the control host only, not any ancestor (a form with `ng-invalid ng-touched` must not turn a valid select red).
 */
export const SELECT_TRIGGER =
  'flex w-full min-w-0 cursor-pointer items-center gap-2 rounded-[var(--fx-input-radius,var(--fx-radius))] border border-(--fx-control-border) ' +
  'bg-(--fx-control-bg) px-3 text-start text-fx-fg transition-[border-color,box-shadow] duration-150 outline-none ' +
  'hover:border-fx-fg-subtle focus-visible:border-fx-primary aria-expanded:border-fx-primary ' +
  'focus-visible:shadow-[0_0_0_var(--fx-ring-width)_var(--fx-ring-color)] aria-expanded:shadow-[0_0_0_var(--fx-ring-width)_var(--fx-ring-color)] ' +
  'disabled:cursor-not-allowed disabled:bg-(--fx-control-disabled-bg) disabled:text-fx-fg-muted disabled:hover:border-(--fx-control-border) ' +
  'aria-disabled:cursor-not-allowed aria-disabled:bg-(--fx-control-disabled-bg) aria-disabled:text-fx-fg-muted aria-disabled:hover:border-(--fx-control-border) ' +
  'aria-invalid:border-fx-danger [fx-select.ng-invalid.ng-touched_&]:border-fx-danger [fx-multiselect.ng-invalid.ng-touched_&]:border-fx-danger';

export const SELECT_TRIGGER_SIZES: Record<FxSize, string> = {
  sm: 'min-h-(--fx-control-height-sm) text-sm',
  md: 'min-h-(--fx-control-height) text-sm',
  lg: 'min-h-(--fx-control-height-lg) text-base',
};

/** Open / close chevron at the end of the trigger. */
export const SELECT_CHEVRON = 'size-4 shrink-0 text-fx-fg-muted';
