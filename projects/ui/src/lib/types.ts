/** Color intent shared by buttons, tags, badges, toasts … */
export type FxSeverity = 'primary' | 'secondary' | 'success' | 'info' | 'warn' | 'danger';

/** Size scale shared by all controls. */
export type FxSize = 'sm' | 'md' | 'lg';

/** Where a floating element is placed relative to its trigger. */
export type FxPlacement =
  'top' | 'bottom' | 'left' | 'right' | 'top-start' | 'top-end' | 'bottom-start' | 'bottom-end';

/** Screen corner / edge for toasts. */
export type FxToastPosition =
  'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';

export interface FxToastConfig {
  position: FxToastPosition;
  /** Default display time in ms; `0` keeps toasts until dismissed. */
  life: number;
}
