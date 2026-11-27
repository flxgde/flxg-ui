/** Card of one node. */
export const ORG_CHART_CARD =
  'rounded-[var(--fx-org-chart-radius,var(--fx-radius))] border border-fx-border-strong bg-fx-bg px-3 py-2 text-sm text-fx-fg transition-colors duration-fx-fast ease-fx ';

export const ORG_CHART_CARD_SELECTABLE = 'cursor-pointer hover:bg-fx-bg-muted ';

export const ORG_CHART_CARD_SELECTED =
  'border-fx-primary! bg-fx-primary-subtle! hover:bg-fx-primary-subtle ';

/** Collapse button, centered below the card. */
export const ORG_CHART_TOGGLE =
  'absolute -bottom-2.5 start-1/2 z-10 inline-flex size-5 -translate-x-1/2 items-center justify-center rounded-full border border-fx-border-strong bg-fx-bg text-fx-fg-muted transition-colors duration-fx-fast ease-fx fx-focus-ring hover:bg-fx-bg-muted rtl:translate-x-1/2';

/** Vertical stub from a card down to the row of its children. */
export const ORG_CHART_CHILDREN =
  'relative flex justify-center pt-3 before:absolute before:top-0 before:start-1/2 before:h-3 before:border-s before:border-[var(--fx-org-chart-line,var(--fx-border))] before:content-[""]';

/** Focus ring on the card while its list item has the keyboard focus. */
const ITEM =
  'relative flex flex-col items-center px-2 outline-none [&:focus-visible>div>[data-card]]:outline-solid [&:focus-visible>div>[data-card]]:outline-[length:var(--fx-ring-width)] [&:focus-visible>div>[data-card]]:outline-(--fx-ring-color) [&:focus-visible>div>[data-card]]:outline-offset-1 ';

/** Roots have no connector above them. */
export const ORG_CHART_ROOT = ITEM;

/** Connector pieces above a child: horizontal line to the siblings, vertical line to the parent stub. */
export const ORG_CHART_CHILD =
  ITEM +
  'pt-3 ' +
  'before:absolute before:top-0 before:start-0 before:h-3 before:w-1/2 before:border-t before:border-e before:border-[var(--fx-org-chart-line,var(--fx-border))] before:content-[""] ' +
  'after:absolute after:top-0 after:end-0 after:h-3 after:w-1/2 after:border-t after:border-[var(--fx-org-chart-line,var(--fx-border))] after:content-[""] ' +
  '[&:first-child:not(:only-child)]:before:hidden first:after:border-s last:after:hidden only:before:border-t-0!';
