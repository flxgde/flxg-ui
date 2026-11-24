export type FxDividerLayout = 'horizontal' | 'vertical';
export type FxDividerType = 'solid' | 'dashed' | 'dotted';
export type FxDividerAlign = 'start' | 'center' | 'end';

export const DIVIDER_HOST: Record<FxDividerLayout, string> = {
  horizontal: 'my-4 flex w-full items-center',
  vertical: 'mx-4 inline-flex flex-col items-center self-stretch',
};

export const DIVIDER_LINE: Record<FxDividerLayout, string> = {
  horizontal: 'border-t',
  vertical: 'border-l',
};

export const DIVIDER_TYPE: Record<FxDividerType, string> = {
  solid: 'border-solid',
  dashed: 'border-dashed',
  dotted: 'border-dotted',
};

/** The line on the side of the content's alignment is short, the other one fills the rest. */
export const DIVIDER_SHORT = 'flex-none basis-[10%]';
export const DIVIDER_LONG = 'flex-1';
