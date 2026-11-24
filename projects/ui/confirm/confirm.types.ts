export interface FxConfirmOptions {
  message: string;
  header?: string;
  /** Defaults to `labels.accept` from the config. */
  acceptLabel?: string;
  /** Defaults to `labels.reject` from the config. */
  rejectLabel?: string;
  /** `danger` styles the accept button red and focuses "reject" initially. */
  severity?: 'primary' | 'danger';
}
