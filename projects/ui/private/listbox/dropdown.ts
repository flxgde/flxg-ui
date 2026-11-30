import {
  OverlayRef,
  createFlexibleConnectedPositionStrategy,
  createOverlayRef,
  createRepositionScrollStrategy,
} from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import { DestroyRef, Injector, TemplateRef, ViewContainerRef, signal } from '@angular/core';
import { fxLeaveOverlay } from '../leave';
import { FX_VIEWPORT_MARGIN, fxConnectedPositions } from '../overlay';

/** Why a dropdown closed. */
export type FxDropdownCloseReason = 'escape' | 'tab' | 'outside' | 'programmatic';

/**
 * Popup below a trigger (by default with the trigger's width): closes on Escape, Tab and clicks outside.
 * A plain class created by `FxDropdownTrigger` (Select, MultiSelect, TreeSelect) and the DatePicker
 * (`new FxDropdown(injector, onClose)`), disposed together with its owner. Building block, not part of the documented API.
 */
export class FxDropdown {
  private ref?: OverlayRef;
  private leavingRef?: OverlayRef;
  private subscriptions?: { unsubscribe(): void }[];
  private readonly openState = signal(false);
  readonly isOpen = this.openState.asReadonly();

  constructor(
    private readonly injector: Injector,
    private readonly onClose: (reason: FxDropdownCloseReason) => void,
  ) {
    injector.get(DestroyRef).onDestroy(() => {
      this.ref?.dispose();
      this.leavingRef?.dispose();
    });
  }

  /** `matchWidth: false` lets the popup take the width of its content instead of the trigger's. */
  open(
    origin: HTMLElement,
    template: TemplateRef<unknown>,
    viewContainer: ViewContainerRef,
    options: { matchWidth?: boolean } = {},
  ): void {
    if (this.openState()) return;
    const ref = createOverlayRef(this.injector, {
      positionStrategy: createFlexibleConnectedPositionStrategy(this.injector, origin)
        .withPositions(fxConnectedPositions('bottom-start'))
        .withViewportMargin(FX_VIEWPORT_MARGIN),
      scrollStrategy: createRepositionScrollStrategy(this.injector),
      minWidth: options.matchWidth === false ? undefined : origin.getBoundingClientRect().width,
    });
    // Unsubscribed on close: the overlay stays attached while it leaves, and the CDK sends keys only to the
    // topmost overlay with subscribers, so a closing popup would swallow the next Escape (of a dialog or cell editor).
    this.subscriptions = [
      ref.keydownEvents().subscribe((e) => {
        if (e.key === 'Escape') {
          e.preventDefault(); // handled: other Escape listeners (toast) must ignore it
          this.close('escape');
        } else if (e.key === 'Tab') this.close('tab');
      }),
      ref.outsidePointerEvents().subscribe((e) => {
        if (!origin.contains(e.target as Node)) this.close('outside');
      }),
    ];
    ref.attach(new TemplatePortal(template, viewContainer));
    this.ref = ref;
    this.openState.set(true);
  }

  close(reason: FxDropdownCloseReason = 'programmatic'): void {
    if (!this.openState()) return;
    const ref = this.ref;
    this.ref = undefined;
    this.subscriptions?.forEach((subscription) => subscription.unsubscribe());
    this.subscriptions = undefined;
    this.openState.set(false);
    this.onClose(reason);
    if (!ref) return;
    this.leavingRef?.dispose();
    this.leavingRef = ref;
    fxLeaveOverlay(ref, () => {
      if (this.leavingRef === ref) this.leavingRef = undefined;
      ref.dispose();
    });
  }
}
