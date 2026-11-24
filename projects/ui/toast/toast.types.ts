export type FxToastSeverity = 'success' | 'info' | 'warn' | 'danger';

export interface FxToastOptions {
  summary: string;
  detail?: string;
  severity?: FxToastSeverity;
  /** Display time in ms, `0` = until dismissed. Defaults to `config.toast.life`. */
  life?: number;
  /** Show the close button. Default `true`. */
  closable?: boolean;
}

export interface FxToastMessage extends Required<Omit<FxToastOptions, 'detail'>> {
  id: number;
  detail?: string;
}
