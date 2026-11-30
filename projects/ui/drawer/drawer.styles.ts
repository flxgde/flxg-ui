import { FX_OVERLAY_BACKDROP } from '@flxgde/ui/private';
import { FxDrawerPosition } from './drawer.types';

const BASE =
  'flex overflow-hidden bg-fx-overlay text-fx-fg shadow-fx-lg transition-[translate,opacity] duration-fx-slow ease-fx-out';

/** Panel classes per position: edge border plus the slide-in start state (`@starting-style`). */
export const DRAWER_PANEL: Record<FxDrawerPosition, string[]> = {
  left: `${BASE} border-e border-fx-surface-border starting:-translate-x-full rtl:starting:translate-x-full data-leaving:-translate-x-full rtl:data-leaving:translate-x-full`.split(
    ' ',
  ),
  right:
    `${BASE} border-s border-fx-surface-border starting:translate-x-full rtl:starting:-translate-x-full data-leaving:translate-x-full rtl:data-leaving:-translate-x-full`.split(
      ' ',
    ),
  top: `${BASE} border-b border-fx-surface-border starting:-translate-y-full data-leaving:-translate-y-full`.split(
    ' ',
  ),
  bottom:
    `${BASE} border-t border-fx-surface-border starting:translate-y-full data-leaving:translate-y-full`.split(
      ' ',
    ),
  full: `${BASE} starting:translate-y-4 starting:opacity-0 data-leaving:translate-y-4 data-leaving:opacity-0`.split(
    ' ',
  ),
};

export const DRAWER_BACKDROP = FX_OVERLAY_BACKDROP;
