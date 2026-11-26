export const root =
  'inline-block w-[var(--fx-calendar-width,19rem)] max-w-full rounded-[var(--fx-calendar-radius,var(--fx-radius-lg))] ' +
  'border border-fx-surface-border bg-fx-overlay-bg p-3 text-sm text-fx-fg';
export const header = 'mb-2 flex items-center justify-between gap-1';
export const title =
  'flex-1 cursor-pointer rounded-[var(--fx-radius)] border-0 bg-transparent px-2 py-1 text-center font-[inherit] font-medium ' +
  'text-inherit hover:bg-fx-bg-muted fx-focus-ring disabled:cursor-default disabled:hover:bg-transparent';
export const nav =
  'inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-[var(--fx-radius)] border-0 bg-transparent ' +
  'text-inherit hover:bg-fx-bg-muted fx-focus-ring disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent';
export const grid = 'w-full border-collapse text-center';
export const weekday = 'size-9 p-0 text-xs font-medium text-fx-fg-muted';
export const row = 'h-9';

const BUTTON =
  'inline-flex size-9 cursor-pointer items-center justify-center border-0 bg-transparent p-0 font-[inherit] ' +
  'fx-focus-ring disabled:cursor-not-allowed disabled:opacity-40 ';

/** Month / year cell button. */
export const cell =
  BUTTON +
  'h-10 w-full rounded-[var(--fx-radius)] hover:bg-fx-bg-muted disabled:hover:bg-transparent ' +
  'aria-[current=true]:font-semibold aria-[current=true]:text-fx-primary-text ' +
  'aria-pressed:bg-fx-primary aria-pressed:text-fx-primary-contrast aria-pressed:hover:bg-fx-primary';
export const cellText = 'text-inherit';
export const cellMuted = 'text-fx-fg-subtle';

/** Day button; range state comes as `data-range="start|middle|end"` on the cell. */
export const day =
  BUTTON +
  'rounded-[var(--fx-radius)] hover:bg-fx-bg-muted disabled:hover:bg-transparent ' +
  'aria-[current=date]:font-semibold aria-[current=date]:text-fx-primary-text ' +
  'data-selected:bg-fx-primary data-selected:text-fx-primary-contrast data-selected:hover:bg-fx-primary';
export const dayText = 'text-inherit';
/** Days of the neighbouring months; the selected state still wins (variant utilities come later). */
export const dayOutside = 'text-fx-fg-subtle';
export const dayCell =
  'p-0 data-[range=middle]:bg-[color-mix(in_oklab,var(--fx-primary)_14%,transparent)] ' +
  'data-[range=start]:rounded-l-[var(--fx-radius)] data-[range=end]:rounded-r-[var(--fx-radius)] ' +
  'data-[range=start]:bg-[color-mix(in_oklab,var(--fx-primary)_14%,transparent)] ' +
  'data-[range=end]:bg-[color-mix(in_oklab,var(--fx-primary)_14%,transparent)]';
export const time = 'mt-2 flex items-center justify-center gap-2 border-t border-fx-border pt-3';
