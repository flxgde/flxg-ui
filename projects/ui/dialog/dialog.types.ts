import { DIALOG_DATA } from '@angular/cdk/dialog';
import { inject } from '@angular/core';

export interface FxDialogConfig<D = unknown> {
  /** Passed to the dialog component, read it with `injectDialogData<D>()`. */
  data?: D;
  /** CSS width of the dialog, default `32rem`. */
  width?: string;
  /** Prevents closing via Escape and backdrop click. */
  disableClose?: boolean;
  /** Accessible name when the dialog has no `fx-dialog` header. */
  ariaLabel?: string;
  /** Element focused on open: CSS selector or `'first-tabbable'` (default) / `'dialog'`. */
  autoFocus?: string;
}

/** Injection token for the data passed to `FxDialog.open()`. */
export const FX_DIALOG_DATA = DIALOG_DATA;

/** Typed access to the dialog data inside a dialog component. */
export function injectDialogData<D>(): D {
  return inject<D>(FX_DIALOG_DATA);
}
