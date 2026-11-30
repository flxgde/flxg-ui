import { FxSize } from '@flxgde/ui';
import { FxButtonVariant } from './button-variant';

export const BUTTON_BASE =
  'relative inline-flex items-center justify-center gap-2 border fx-label whitespace-nowrap select-none ' +
  'cursor-pointer no-underline transition-[background-color,border-color,color,opacity,scale] duration-fx-fast ease-fx fx-focus-ring motion-safe:active:scale-[0.98] ' +
  'rounded-[var(--fx-button-radius,var(--fx-radius))] ' +
  'disabled:cursor-not-allowed aria-disabled:pointer-events-none';

export const BUTTON_VARIANTS: Record<FxButtonVariant, string> = {
  solid:
    'border-(--_fx-c) bg-(--_fx-c) text-(--_fx-c-contrast) ' +
    '[background-image:var(--fx-raised-bg-image)] [box-shadow:var(--fx-raised-shadow)] ' +
    'active:[background-image:var(--fx-pressed-bg-image)] active:[box-shadow:var(--fx-pressed-shadow)] ' +
    'hover:bg-[color-mix(in_oklab,var(--_fx-c)_85%,var(--_fx-c-shade))] hover:border-[color:color-mix(in_oklab,var(--_fx-c)_85%,var(--_fx-c-shade))] ' +
    'active:bg-[color-mix(in_oklab,var(--_fx-c)_72%,var(--_fx-c-shade))] ' +
    'disabled:bg-(--_fx-c) disabled:border-(--_fx-c) disabled:opacity-55 aria-disabled:opacity-55',
  outlined:
    'border-(--_fx-c-text) bg-transparent text-(--_fx-c-text) ' +
    'hover:bg-[color-mix(in_oklab,var(--_fx-c)_10%,transparent)] active:bg-[color-mix(in_oklab,var(--_fx-c)_18%,transparent)] ' +
    'disabled:bg-transparent disabled:opacity-55 aria-disabled:opacity-55',
  text:
    'border-transparent bg-transparent text-(--_fx-c-text) ' +
    'hover:bg-[color-mix(in_oklab,var(--_fx-c)_10%,transparent)] active:bg-[color-mix(in_oklab,var(--_fx-c)_18%,transparent)] ' +
    'disabled:bg-transparent disabled:text-fx-fg-muted aria-disabled:text-fx-fg-muted',
};

export const BUTTON_SIZES: Record<FxSize, string> = {
  sm: 'h-(--fx-control-height-sm) px-3 text-sm',
  md: 'h-(--fx-control-height) px-4 text-sm',
  lg: 'h-(--fx-control-height-lg) px-5 text-base',
};

export const BUTTON_ICON_ONLY_SIZES: Record<FxSize, string> = {
  sm: 'w-(--fx-control-height-sm) px-0',
  md: 'w-(--fx-control-height) px-0',
  lg: 'w-(--fx-control-height-lg) px-0',
};
