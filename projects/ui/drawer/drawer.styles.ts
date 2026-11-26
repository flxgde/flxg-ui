import { FxDrawerPosition } from './drawer.types';

const BASE =
  'flex overflow-hidden bg-fx-overlay text-fx-fg shadow-fx-lg transition-[translate] duration-fx-slow ease-fx-out';

/** Panel classes per position: edge border plus the slide-in start state (`@starting-style`). */
export const DRAWER_PANEL: Record<FxDrawerPosition, string[]> = {
  left: `${BASE} border-e border-fx-border starting:-translate-x-full rtl:starting:translate-x-full`.split(
    ' ',
  ),
  right:
    `${BASE} border-s border-fx-border starting:translate-x-full rtl:starting:-translate-x-full`.split(
      ' ',
    ),
  top: `${BASE} border-b border-fx-border starting:-translate-y-full`.split(' '),
  bottom: `${BASE} border-t border-fx-border starting:translate-y-full`.split(' '),
  full: `${BASE} starting:translate-y-4`.split(' '),
};

export const DRAWER_BACKDROP = ['bg-fx-backdrop'];
