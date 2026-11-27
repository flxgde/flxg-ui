export type FxFloatLabelVariant = 'over' | 'in' | 'on';
export type FxInputIconPosition = 'start' | 'end';

/**
 * Room for the icons inside the input. Both sides are always listed; a rule only applies when its
 * `:has()` matches.
 */
export const ICON_FIELD =
  'relative [&:has([data-position=start])_input]:ps-9 [&:has([data-position=end])_input]:pe-9';

export const INPUT_ICON: Record<FxInputIconPosition, string> = {
  start: 'pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-fx-fg-muted',
  end: 'pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-fx-fg-muted',
};

export const INPUT_GROUP =
  'relative flex items-stretch ' +
  '[&>*]:relative [&>*:focus-within]:z-10 [&>input]:flex-1 ' +
  '[&>*:not(:first-child)]:-ms-px [&>*:not(:first-child)]:rounded-s-none ' +
  '[&>*:not(:last-child)]:rounded-e-none';

export const INPUT_GROUP_ADDON =
  'inline-flex h-(--fx-control-height) shrink-0 items-center justify-center gap-2 border ' +
  'border-(--fx-control-border) bg-fx-bg-muted px-3 text-sm text-fx-fg-muted ' +
  'rounded-[var(--fx-input-radius,var(--fx-radius))]';

/**
 * Select inside a label variant with the label in the box: room on top for the label, and the
 * chevron centered on the whole box again ((pt-5 - pb-1.5) / 2 = 7px up).
 */
const SELECT_IN =
  '[&>fx-select_[role=combobox]]:h-auto [&>fx-select_[role=combobox]]:pt-5 [&>fx-select_[role=combobox]]:pb-1.5 ' +
  '[&>fx-select_[role=combobox]>svg]:-translate-y-[0.4375rem]';

/** Label inside the field's box; the variants only differ in where an active label goes. */
const FLOAT_LABEL =
  '[&>label]:pointer-events-none [&>label]:absolute [&>label]:start-3 [&>label]:top-1/2 ' +
  '[&>label]:-translate-y-1/2 [&>label]:text-sm [&>label]:leading-none [&>label]:whitespace-nowrap ' +
  '[&>label]:text-fx-fg-subtle [&>label]:transition-[top,translate,font-size,color,inset-inline-start,padding-inline,background-color] [&>label]:duration-fx [&>label]:ease-fx ' +
  '[&:focus-within>label]:text-fx-primary-text ' +
  '[&:has([aria-invalid=true])>label]:text-fx-danger-text ' +
  '[&>input]:placeholder:text-transparent [&[data-active]>input]:placeholder:text-fx-fg-subtle ' +
  '[&>textarea]:placeholder:text-transparent [&[data-active]>textarea]:placeholder:text-fx-fg-subtle ' +
  '[&:not([data-active])_[data-placeholder]]:text-transparent';

/**
 * Resting label of a textarea: on its first text line (below the padding, line height of `text-sm`)
 * instead of vertically centered. The `in` variant has more top padding (`pt-6`).
 */
const FLOAT_TEXTAREA =
  '[&:not([data-active]):has(>textarea)>label]:translate-y-0 [&:not([data-active]):has(>textarea)>label]:leading-5 ';
const FLOAT_TEXTAREA_TOP = '[&:not([data-active]):has(>textarea)>label]:top-2 ';
const FLOAT_TEXTAREA_TOP_IN = '[&:not([data-active]):has(>textarea)>label]:top-6 ';

export const FLOAT_LABEL_VARIANTS: Record<FxFloatLabelVariant, string> = {
  over: `${FLOAT_LABEL} ${FLOAT_TEXTAREA}${FLOAT_TEXTAREA_TOP}[&[data-active]>label]:top-0 [&[data-active]>label]:-translate-y-[1.5rem] [&[data-active]>label]:text-xs`,
  in:
    `${FLOAT_LABEL} ${FLOAT_TEXTAREA}${FLOAT_TEXTAREA_TOP_IN}` +
    '[&>textarea]:pt-6 [&>textarea]:pb-2 [&>input]:h-auto [&>input]:pt-5 [&>input]:pb-1.5 [&>select]:h-auto [&>select]:pt-5 [&>select]:pb-1.5 ' +
    `${SELECT_IN} ` +
    '[&[data-active]>label]:top-2 [&[data-active]>label]:translate-y-0 [&[data-active]>label]:text-xs',
  on:
    `${FLOAT_LABEL} ${FLOAT_TEXTAREA}${FLOAT_TEXTAREA_TOP}[&[data-active]>label]:top-0 [&[data-active]>label]:start-2 [&[data-active]>label]:px-1 ` +
    '[&[data-active]>label]:text-xs [&[data-active]>label]:bg-(--fx-control-bg)',
};

export const IFTA_LABEL =
  'relative block [&>label]:pointer-events-none [&>label]:absolute [&>label]:start-3 [&>label]:top-1.5 ' +
  '[&>label]:text-xs [&>label]:leading-none [&>label]:text-fx-fg-muted ' +
  '[&:focus-within>label]:text-fx-primary-text ' +
  '[&:has([aria-invalid=true])>label]:text-fx-danger-text ' +
  '[&>input]:h-auto [&>input]:pt-5 [&>input]:pb-1.5 [&>select]:h-auto [&>select]:pt-5 [&>select]:pb-1.5 ' +
  `${SELECT_IN} ` +
  '[&>textarea]:pt-6';
