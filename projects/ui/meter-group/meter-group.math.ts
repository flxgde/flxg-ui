/**
 * Segment widths in percent of the bar for the given values: each value relative to `max`, clamped so that the
 * segments never add up to more than the whole bar (later segments shrink, none gets negative).
 */
export function fxMeterWidths(values: readonly number[], max: number): number[] {
  let rest = 100;
  return values.map((value) => {
    const width = Math.max(0, Math.min((value / max) * 100, rest));
    rest -= width;
    return width;
  });
}
