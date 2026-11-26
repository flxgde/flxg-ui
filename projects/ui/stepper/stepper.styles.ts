export const STEP_CLASSES =
  'group flex flex-1 cursor-pointer items-center gap-2 outline-none last:flex-none ' +
  'aria-disabled:cursor-not-allowed aria-disabled:opacity-50';

export const STEP_BADGE_CLASSES =
  'inline-flex size-(--fx-step-size,2rem) shrink-0 items-center justify-center rounded-full border-2 ' +
  'border-fx-border-strong bg-fx-bg text-sm font-semibold text-fx-fg-muted transition-colors duration-fx ease-fx ' +
  'group-focus-visible:shadow-[0_0_0_1px_var(--fx-bg),0_0_0_calc(var(--fx-ring-width)+1px)_var(--fx-ring-color)] ' +
  'group-aria-selected:border-fx-primary group-aria-selected:bg-fx-primary group-aria-selected:text-fx-primary-contrast';

export const STEP_BADGE_DONE_CLASSES = 'border-fx-primary text-fx-primary-text';

export const STEP_LABEL_CLASSES =
  'whitespace-nowrap text-sm font-medium text-fx-fg-muted group-aria-selected:text-fx-fg';

export const STEP_CONNECTOR_CLASSES =
  'pointer-events-none mx-1 h-0.5 min-w-4 flex-1 rounded-full bg-fx-border transition-colors duration-fx ease-fx';

export const STEP_CONNECTOR_DONE_CLASSES = 'bg-fx-primary';
