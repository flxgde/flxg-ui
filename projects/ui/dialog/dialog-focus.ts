import type { DialogRef } from '@angular/cdk/dialog';
import { Injector, afterNextRender } from '@angular/core';

const TABBABLE =
  ':is(input:not([type=hidden]), select, textarea, button, a[href], [tabindex]):not([disabled], [tabindex="-1"])';

/** Default `autoFocus`: the first tabbable element of the dialog content, not the header's close button. */
export const DIALOG_AUTOFOCUS = `[data-fx-dialog-body] ${TABBABLE}`;

/** Focuses the dialog container when the default selector found nothing, so focus never stays behind the backdrop. */
export function fxFocusDialogFallback(
  ref: Pick<DialogRef<unknown, unknown>, 'overlayRef'>,
  injector: Injector,
): void {
  afterNextRender(
    () => {
      const pane = ref.overlayRef.overlayElement;
      if (pane.contains(document.activeElement)) return;
      pane.querySelector<HTMLElement>('[role=dialog]')?.focus();
    },
    { injector },
  );
}
