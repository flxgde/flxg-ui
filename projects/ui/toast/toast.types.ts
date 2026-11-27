import { TemplateRef } from '@angular/core';

export type FxToastSeverity = 'success' | 'info' | 'warn' | 'danger';

export interface FxToastOptions {
  summary: string;
  detail?: string;
  severity?: FxToastSeverity;
  /** Display time in ms, `0` = until dismissed. Defaults to `config.toast.life`. */
  life?: number;
  /** Show the close button. Default `true`. */
  closable?: boolean;
  /**
   * Custom content rendered instead of summary and detail, inside the usual frame (icon, close button, timer).
   * `summary` (and `detail`) are still announced to screen readers.
   * Template reads must be signals: plain fields of an OnPush host go stale. The toast keeps rendering after the
   * declaring component is destroyed – keep `life` > 0 or dismiss it in `ngOnDestroy` / a `DestroyRef`.
   */
  template?: TemplateRef<FxToastTemplateContext>;
  /** Any data for the template, available as `message.data`. */
  data?: unknown;
}

export interface FxToastTemplateContext {
  /** The message, including `data`. */
  $implicit: FxToastMessage;
  /** Closes this toast. */
  dismiss: () => void;
}

export interface FxToastMessage extends Required<
  Omit<FxToastOptions, 'detail' | 'template' | 'data'>
> {
  id: number;
  detail?: string;
  template?: TemplateRef<FxToastTemplateContext>;
  data?: unknown;
}
