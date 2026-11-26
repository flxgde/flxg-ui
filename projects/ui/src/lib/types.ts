/** Color intent shared by buttons, tags, badges, toasts … */
export type FxSeverity = 'primary' | 'secondary' | 'success' | 'info' | 'warn' | 'danger';

/** Size scale shared by all controls. */
export type FxSize = 'sm' | 'md' | 'lg';

/**
 * Tailwind classes that expose a severity as the private custom properties `--_fx-c` (color for backgrounds,
 * borders and icons), `--_fx-c-contrast` (text on top of it) and `--_fx-c-text` (the color as text on the page
 * background; falls back to the base color unless `--fx-<severity>-text` is set). Components style themselves
 * against these variables, which keeps the class matrix small. Strings must stay literal so Tailwind can detect them.
 */
export const FX_SEVERITY_VARS: Record<FxSeverity, string> = {
  primary:
    '[--_fx-c:var(--fx-primary)] [--_fx-c-contrast:var(--fx-primary-contrast)] [--_fx-c-text:var(--fx-primary-text,var(--fx-primary))]',
  secondary:
    '[--_fx-c:var(--fx-secondary)] [--_fx-c-contrast:var(--fx-secondary-contrast)] [--_fx-c-text:var(--fx-secondary-text,var(--fx-secondary))]',
  success:
    '[--_fx-c:var(--fx-success)] [--_fx-c-contrast:var(--fx-success-contrast)] [--_fx-c-text:var(--fx-success-text,var(--fx-success))]',
  info: '[--_fx-c:var(--fx-info)] [--_fx-c-contrast:var(--fx-info-contrast)] [--_fx-c-text:var(--fx-info-text,var(--fx-info))]',
  warn: '[--_fx-c:var(--fx-warn)] [--_fx-c-contrast:var(--fx-warn-contrast)] [--_fx-c-text:var(--fx-warn-text,var(--fx-warn))]',
  danger:
    '[--_fx-c:var(--fx-danger)] [--_fx-c-contrast:var(--fx-danger-contrast)] [--_fx-c-text:var(--fx-danger-text,var(--fx-danger))]',
};

/** Where a floating element is placed relative to its trigger. */
export type FxPlacement =
  'top' | 'bottom' | 'left' | 'right' | 'top-start' | 'top-end' | 'bottom-start' | 'bottom-end';

/** Screen corner / edge for toasts. */
export type FxToastPosition =
  'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';
