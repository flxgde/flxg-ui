import { FX_OVERLAY_BACKDROP, FX_OVERLAY_PANEL } from '@flxgde/ui/private';

export const DIALOG_PANEL = (
  FX_OVERLAY_PANEL +
  ' flex max-h-[calc(100dvh-2rem)] overflow-hidden transition-[opacity,scale] duration-fx-slow ease-fx-out starting:scale-95 starting:opacity-0 data-leaving:scale-95 data-leaving:opacity-0'
).split(/\s+/);

export const DIALOG_BACKDROP = FX_OVERLAY_BACKDROP;
