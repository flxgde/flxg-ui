import { DialogConfig, DialogRef } from '@angular/cdk/dialog';
import { fxLeaveOverlay } from '@flxg/ui';

/**
 * Lets a CDK dialog play its leave animation: `ref.close()` (also called by the CDK itself on Escape and backdrop
 * click) first restores focus to the element that was focused when the dialog opened, marks the overlay as leaving
 * and disposes it after the transition. Call it right after `dialog.open()`, while the opener still has focus.
 *
 * The dialog counts as closed when the leave **starts**: `onClosing` runs then (update state there), while the CDK's
 * `closed` event (and `FxDialogRef.closed`) fires after the animation, together with the disposal.
 * The returned function closes immediately without animation or `onClosing` (owner destroyed).
 */
export function fxAnimateDialogLeave<R, C>(
  ref: DialogRef<R, C>,
  onClosing?: () => void,
): () => void {
  const doc = ref.overlayRef.overlayElement.ownerDocument;
  const opener = doc.activeElement instanceof HTMLElement ? doc.activeElement : null;
  const close = ref.close.bind(ref);
  let leaving = false;
  ref.close = (result, options) => {
    if (leaving || !ref.containerInstance) return;
    const { closePredicate } = ref.config;
    if (
      closePredicate &&
      !closePredicate(result, ref.config as DialogConfig, ref.componentInstance)
    )
      return;
    leaving = true;
    onClosing?.();
    // Keyboard users must not wait for the animation: focus moves back now (the CDK would do it on dispose).
    if (opener?.isConnected && ref.overlayRef.overlayElement.contains(doc.activeElement)) {
      opener.focus();
    }
    fxLeaveOverlay(ref.overlayRef, () => close(result, options));
  };
  return () => close();
}
