import { CdkMenuTrigger } from '@angular/cdk/menu';
import { OverlayRef } from '@angular/cdk/overlay';
import { fxLeaveOverlay } from '@flxg/ui';

/**
 * Lets the CDK menu play its leave animation. The trigger's `close()` emits `closed` and then detaches the overlay;
 * that detach is postponed until the transition ended. Meanwhile the menu counts as closed (`aria-expanded`,
 * toggling) and focus returns to the trigger at once (the CDK would do it only when the menu is destroyed).
 * Opening again while the old menu is still leaving detaches it right away.
 */
export function fxAnimateMenuLeave(trigger: CdkMenuTrigger, host: HTMLElement): void {
  const close = trigger.close.bind(trigger);
  const open = trigger.open.bind(trigger);
  const isOpen = trigger.isOpen.bind(trigger);
  let finishNow: (() => void) | undefined;
  let closing = false;

  trigger.isOpen = () => !finishNow && isOpen();
  trigger.close = () => {
    // `overlayRef` is protected in the CDK typings but stable at runtime (used by its own subclasses).
    const ref = (trigger as unknown as { overlayRef: OverlayRef | null }).overlayRef;
    // `close()` re-enters through the menu stack's `closed` event: only the outer call starts the leave.
    if (closing || !ref?.hasAttached() || finishNow) return close();
    closing = true;
    // Run the CDK's close without its detach, then detach after the leave.
    const detach = ref.detach;
    let skipped = false;
    ref.detach = () => void (skipped = true);
    close();
    closing = false;
    ref.detach = detach;
    if (!skipped) return;
    if (ref.overlayElement.contains(document.activeElement)) host.focus();
    const cancel = fxLeaveOverlay(ref, () => {
      finishNow = undefined;
      ref.detach();
    });
    if (ref.hasAttached()) {
      finishNow = () => {
        cancel();
        finishNow = undefined;
        ref.detach();
      };
    }
  };
  trigger.open = () => {
    finishNow?.();
    open();
  };
}
