/**
 * Look of the checkbox box for components that draw a decorative checkbox (tree rows …) instead of
 * embedding a real input. Add `CHECKBOX_BOX_ON` when checked or partial. Size and radius follow
 * `--fx-checkbox-size` and `--fx-checkbox-radius`.
 */
export const CHECKBOX_BOX =
  'inline-flex [box-shadow:var(--fx-checkbox-shadow,var(--fx-inset-shadow))] size-[var(--fx-checkbox-size,1.125rem)] shrink-0 items-center justify-center rounded-[var(--fx-checkbox-radius,var(--fx-radius-sm))] border border-(--fx-control-border) bg-(--fx-control-bg) transition-colors duration-fx ease-fx';

/** Class of the check / dash glyph inside `CHECKBOX_BOX` (same size as in `fx-checkbox`). */
export const CHECKBOX_GLYPH = 'size-[70%] text-fx-primary-contrast';

/** Checked / partial colors for `CHECKBOX_BOX`. */
export const CHECKBOX_BOX_ON =
  'border-fx-primary bg-fx-primary [--fx-checkbox-shadow:var(--fx-checked-shadow,0_0_#0000)]';
