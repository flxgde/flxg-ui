/**
 * Look of the checkbox box for components that draw a decorative checkbox (tree rows …) instead of
 * embedding a real input. Add `CHECKBOX_BOX_ON` when checked or partial. Size and radius follow
 * `--fx-checkbox-size` and `--fx-checkbox-radius`.
 */
export const CHECKBOX_BOX =
  'inline-flex size-[var(--fx-checkbox-size,1.125rem)] shrink-0 items-center justify-center rounded-[var(--fx-checkbox-radius,var(--fx-radius-sm))] border border-(--fx-control-border) bg-(--fx-control-bg) transition-colors duration-fx ease-fx';

/** Checked / partial colors for `CHECKBOX_BOX`. */
export const CHECKBOX_BOX_ON = 'border-fx-primary bg-fx-primary';
