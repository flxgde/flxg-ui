import { FX_FOCUSABLE } from '@flxgde/ui/private';
import type { DialogRef } from '@angular/cdk/dialog';
import { DOCUMENT, Injector, afterNextRender } from '@angular/core';

/** Default `autoFocus`: the first tabbable element of the dialog content, not the header's close button. */
export const DIALOG_AUTOFOCUS = `[data-fx-dialog-body] ${FX_FOCUSABLE}`;

/**
 * Runs after the default selector: if nothing in the dialog has focus, focuses the first tabbable element of the whole
 * dialog (dialogs without `fx-dialog` layout), else the dialog container, so focus never stays behind the backdrop.
 */
export function fxFocusDialogFallback(
  ref: Pick<DialogRef<unknown, unknown>, 'overlayRef'>,
  injector: Injector,
): void {
  const doc = injector.get(DOCUMENT);
  afterNextRender(
    () => {
      const pane = ref.overlayRef.overlayElement;
      if (pane.contains(doc.activeElement)) return;
      const target =
        pane.querySelector<HTMLElement>(`${FX_FOCUSABLE}:not(.cdk-focus-trap-anchor)`) ??
        pane.querySelector('[role=dialog]');
      (target as HTMLElement | null)?.focus();
    },
    { injector },
  );
}
