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
   * `summary` is still required: it is announced to screen readers.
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
