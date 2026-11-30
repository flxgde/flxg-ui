import { FxToastPosition } from '@flxgde/ui';

export const TOAST_ITEM =
  'pointer-events-auto relative flex overflow-hidden w-full items-start gap-3 rounded-[var(--fx-toast-radius,var(--fx-radius-lg))] ' +
  'border border-fx-surface-border border-l-4 border-l-(--_fx-c) bg-fx-overlay p-3 text-sm text-fx-fg shadow-fx-lg ' +
  'transition-[opacity,translate] duration-fx-slow ease-fx-out starting:translate-y-2 starting:opacity-0';

/** Column alignment of the toast stack per position. */
export const TOAST_STACK: Record<FxToastPosition, string> = {
  'top-left': 'flex-col',
  'top-center': 'flex-col',
  'top-right': 'flex-col',
  'bottom-left': 'flex-col-reverse',
  'bottom-center': 'flex-col-reverse',
  'bottom-right': 'flex-col-reverse',
};
