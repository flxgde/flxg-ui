/**
 * Position of the content relative to the line (PrimeNG `align`). `left` / `top` put the line first and the
 * content after it, `right` / `bottom` the other way round. Vertical and horizontal names are interchangeable.
 */
export type FxTimelineAlign = 'left' | 'right' | 'alternate' | 'top' | 'bottom';

/** `vertical`: events top to bottom, `horizontal`: left to right. */
export type FxTimelineLayout = 'vertical' | 'horizontal';

/** Context of `fxTimelineContent`, `fxTimelineOpposite` and `fxTimelineMarker` templates. */
export interface FxTimelineContext {
  /** The event (an entry of `value`). Typed loosely because events are arbitrary objects. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  $implicit: any;
  /** Index of the event in `value`. */
  index: number;
}
