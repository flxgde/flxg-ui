import { DIALOG_DATA, DialogConfig, DialogRef } from '@angular/cdk/dialog';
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
  /** Element focused on open: CSS selector or `'first-tabbable'` / `'dialog'`. Default: the first tabbable element of the
   * dialog content (not the close button), else the first one anywhere in the dialog, else the dialog itself. */
  autoFocus?: string;
}

/** Injection token for the data passed to `FxDialog.open()`. */
export const FX_DIALOG_DATA = DIALOG_DATA;

/** Typed access to the dialog data inside a dialog component. */
export function injectDialogData<D>(): D {
  return inject<D>(FX_DIALOG_DATA);
}

/** CDK dialog options plus the dismiss behavior `FxTemplateDialog` implements itself. */
export interface FxTemplateDialogConfig extends Partial<DialogConfig<unknown, DialogRef>> {
  /** Escape closes the dialog (default `true`). */
  closeOnEscape?: boolean;
  /** A click on the backdrop closes the dialog (default `false`). */
  closeOnBackdrop?: boolean;
}
