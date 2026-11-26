import { FxSize } from '@flxg/ui';

export type FxMessageVariant = 'subtle' | 'outlined' | 'simple';

export const MESSAGE_BASE =
  'flex items-start text-[color:color-mix(in_oklab,var(--_fx-c-text)_70%,var(--fx-fg))] ' +
  'rounded-[var(--fx-message-radius,var(--fx-radius))] transition-opacity duration-fx ease-fx-in data-leaving:opacity-0';

export const MESSAGE_VARIANTS: Record<FxMessageVariant, string> = {
  subtle:
    'border border-[color-mix(in_oklab,var(--_fx-c)_30%,transparent)] bg-[color-mix(in_oklab,var(--_fx-c)_12%,var(--fx-bg))]',
  outlined: 'border border-(--_fx-c) bg-transparent',
  simple: 'border-0 bg-transparent',
};

export const MESSAGE_SIZES: Record<FxSize, string> = {
  sm: 'gap-1.5 text-xs',
  md: 'gap-2 text-sm',
  lg: 'gap-2.5 text-base',
};

/** Padding of the boxed variants (`simple` has none). */
export const MESSAGE_PADDING: Record<FxSize, string> = {
  sm: 'px-2 py-1',
  md: 'px-3 py-2',
  lg: 'px-4 py-3',
};
