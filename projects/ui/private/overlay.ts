import { ConnectedPosition } from '@angular/cdk/overlay';
import { FxPlacement } from '@flxg/ui';

const GAP = 6;

const P: Record<FxPlacement, ConnectedPosition> = {
  top: { originX: 'center', originY: 'top', overlayX: 'center', overlayY: 'bottom', offsetY: -GAP },
  bottom: {
    originX: 'center',
    originY: 'bottom',
    overlayX: 'center',
    overlayY: 'top',
    offsetY: GAP,
  },
  left: { originX: 'start', originY: 'center', overlayX: 'end', overlayY: 'center', offsetX: -GAP },
  right: { originX: 'end', originY: 'center', overlayX: 'start', overlayY: 'center', offsetX: GAP },
  'top-start': {
    originX: 'start',
    originY: 'top',
    overlayX: 'start',
    overlayY: 'bottom',
    offsetY: -GAP,
  },
  'top-end': { originX: 'end', originY: 'top', overlayX: 'end', overlayY: 'bottom', offsetY: -GAP },
  'bottom-start': {
    originX: 'start',
    originY: 'bottom',
    overlayX: 'start',
    overlayY: 'top',
    offsetY: GAP,
  },
  'bottom-end': {
    originX: 'end',
    originY: 'bottom',
    overlayX: 'end',
    overlayY: 'top',
    offsetY: GAP,
  },
};

const FALLBACK: Record<FxPlacement, FxPlacement> = {
  top: 'bottom',
  bottom: 'top',
  left: 'right',
  right: 'left',
  'top-start': 'bottom-start',
  'top-end': 'bottom-end',
  'bottom-start': 'top-start',
  'bottom-end': 'top-end',
};

/** CDK positions for a placement, with the opposite side as fallback when space runs out. */
export function fxConnectedPositions(placement: FxPlacement): ConnectedPosition[] {
  return [P[placement], P[FALLBACK[placement]]];
}

/** Surface classes shared by floating panels (popover, menu, dialog). */
export const FX_OVERLAY_PANEL =
  'rounded-[var(--fx-overlay-radius,var(--fx-radius-lg))] border border-fx-surface-border bg-fx-overlay text-fx-fg shadow-fx-lg';

/**
 * Backdrop of modal overlays. The CDK sets its own 400 ms fade (and `prefers-reduced-motion` 1 ms) in CSS that
 * Tailwind utilities do not beat (unlayered CDK CSS, or its own CSS layer), so the motion tokens need `!`.
 */
export const FX_OVERLAY_BACKDROP = ['bg-fx-backdrop', 'duration-fx-slow!', 'ease-fx-out!'];

/**
 * Minimum distance in px between a connected overlay (popover, dropdown panel) and the viewport edge.
 * Building block, not part of the documented API.
 */
export const FX_VIEWPORT_MARGIN = 8;
