import type { DialogRef } from '@angular/cdk/dialog';
import { DOCUMENT, Injector, afterNextRender } from '@angular/core';

const TABBABLE =
  ':is(input:not([type=hidden]), select, textarea, button, a[href], [tabindex]):not([disabled], [tabindex="-1"])';

/** Default `autoFocus`: the first tabbable element of the dialog content, not the header's close button. */
export const DIALOG_AUTOFOCUS = `[data-fx-dialog-body] ${TABBABLE}`;

/**
 * Runs after the default selector: if nothing in the dialog has focus, focuses the first tabbable element of the whole
 * dialog (dialogs without `fx-dialog` layout), else the dialog container, so focus never stays behind the backdrop.
 */
export function fxFocusDialogFallback(
  ref: Pick<DialogRef<unknown, unknown>, 'overlayRef'>,
  injector: Injector,
): void {
  const document = injector.get(DOCUMENT);
  afterNextRender(
    () => {
      const pane = ref.overlayRef.overlayElement;
      if (pane.contains(document.activeElement)) return;
      const target =
        pane.querySelector<HTMLElement>(`${TABBABLE}:not(.cdk-focus-trap-anchor)`) ??
        pane.querySelector('[role=dialog]');
      (target as HTMLElement | null)?.focus();
    },
    { injector },
  );
}
