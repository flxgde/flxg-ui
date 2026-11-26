import { DialogRef } from '@angular/cdk/dialog';
import { fxLeaveOverlay } from '@flxg/ui';

/**
 * Lets a CDK dialog play its leave animation: `ref.close()` (also called by the CDK itself on Escape and backdrop
 * click) first restores focus to the element that was focused when the dialog opened, marks the overlay as leaving
 * and disposes it after the transition. Call it right after `dialog.open()`, while the opener still has focus.
 * `ref.closed` emits after the animation. The returned function closes immediately (owner destroyed).
 */
export function fxAnimateDialogLeave<R, C>(ref: DialogRef<R, C>): () => void {
  const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const close = ref.close.bind(ref);
  let leaving = false;
  ref.close = (result, options) => {
    if (leaving || !ref.containerInstance) return;
    leaving = true;
    // Keyboard users must not wait for the animation: focus moves back now (the CDK would do it on dispose).
    if (opener?.isConnected && ref.overlayRef.overlayElement.contains(document.activeElement)) {
      opener.focus();
    }
    fxLeaveOverlay(ref.overlayRef, () => close(result, options));
  };
  return () => close();
}
