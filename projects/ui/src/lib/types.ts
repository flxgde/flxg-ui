/** Color intent shared by buttons, tags, badges, toasts … */
export type FxSeverity = 'primary' | 'secondary' | 'success' | 'info' | 'warn' | 'danger';

/** Size scale shared by all controls. */
export type FxSize = 'sm' | 'md' | 'lg';

/**
 * Tailwind classes that expose a severity as the private custom properties `--_fx-c` (color) and
 * `--_fx-c-contrast` (text on top of it). Components style themselves against these two variables,
 * which keeps the class matrix small. Strings must stay literal so Tailwind can detect them.
 */
export const FX_SEVERITY_VARS: Record<FxSeverity, string> = {
  primary: '[--_fx-c:var(--fx-primary)] [--_fx-c-contrast:var(--fx-primary-contrast)]',
  secondary: '[--_fx-c:var(--fx-secondary)] [--_fx-c-contrast:var(--fx-secondary-contrast)]',
  success: '[--_fx-c:var(--fx-success)] [--_fx-c-contrast:var(--fx-success-contrast)]',
  info: '[--_fx-c:var(--fx-info)] [--_fx-c-contrast:var(--fx-info-contrast)]',
  warn: '[--_fx-c:var(--fx-warn)] [--_fx-c-contrast:var(--fx-warn-contrast)]',
  danger: '[--_fx-c:var(--fx-danger)] [--_fx-c-contrast:var(--fx-danger-contrast)]',
};

/** Where a floating element is placed relative to its trigger. */
export type FxPlacement =
  'top' | 'bottom' | 'left' | 'right' | 'top-start' | 'top-end' | 'bottom-start' | 'bottom-end';

/** Screen corner / edge for toasts. */
export type FxToastPosition =
  'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';
