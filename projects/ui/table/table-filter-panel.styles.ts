import { FX_OVERLAY_PANEL } from '@flxgde/ui/private';

/** Positioning context of the panel: the scroll container and the panel are siblings in it. */
export const FILTER_PANEL_HOST = 'relative isolate @container';
/** While open, short tables still leave room for several filters. */
export const FILTER_PANEL_HOST_OPEN =
  'relative isolate @container min-h-[var(--fx-filter-panel-min-height,22rem)]';

export const FILTER_PANEL =
  `${FX_OVERLAY_PANEL} absolute inset-y-0 start-0 z-10 flex w-[min(var(--fx-filter-panel-width,20rem),100%)] flex-col @max-md:w-full overflow-hidden ` +
  'transition-[opacity,translate] duration-fx-slow ease-fx-out starting:-translate-x-2 starting:opacity-0 data-leaving:-translate-x-2 data-leaving:opacity-0';
export const FILTER_PANEL_HEADER =
  'flex items-center justify-between gap-2 border-b border-fx-border px-4 py-2';
export const FILTER_PANEL_TITLE = 'm-0 text-base fx-heading';
/**
 * The body scrolls; the option lists inside do not (`--_fx-options-max-h:none`), but their `overscroll-contain`
 * swallowed the wheel (measured: panel `scrollTop` stayed 0) – so containment is switched off inside the body.
 */
export const FILTER_PANEL_BODY =
  'flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 [--_fx-options-max-h:none] [&_*]:overscroll-auto!';
export const FILTER_PANEL_LABEL = 'mb-1.5 block text-sm font-medium';
export const FILTER_PANEL_FOOTER =
  'flex items-center justify-between gap-2 border-t border-fx-border px-4 py-3';

export const FILTER_TOGGLE_BADGE =
  'inline-flex min-w-5 items-center justify-center rounded-full bg-fx-primary px-1.5 text-xs font-semibold text-fx-primary-contrast';
