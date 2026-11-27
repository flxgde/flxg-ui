/** Number of decimals of a number (`0.25` → 2); used to avoid float noise like `0.30000000000000004`. */
export function decimals(n: number): number {
  const text = String(n);
  if (text.includes('e-')) {
    return Number(text.split('e-')[1]);
  }
  return text.split('.')[1]?.length ?? 0;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/** Snaps `value` to the nearest `min + n * step` inside `[min, max]`, rounded to the step's precision. */
export function snap(value: number, min: number, max: number, step: number): number {
  const stepped = step > 0 ? min + Math.round((value - min) / step) * step : value;
  const digits = Math.max(decimals(step), decimals(min));
  return clamp(Number(stepped.toFixed(digits)), min, max);
}

/** Position of `value` between `min` and `max` in percent. */
export function percent(value: number, min: number, max: number): number {
  return max > min ? ((clamp(value, min, max) - min) / (max - min)) * 100 : 0;
}

/** Index of the thumb closest to `raw`; on a tie the pointer side decides. */
export function nearestThumb(raw: number, values: number[]): number {
  if (values.length < 2) {
    return 0;
  }
  const nearLower = Math.abs(raw - values[0]);
  const nearUpper = Math.abs(raw - values[1]);
  return nearLower < nearUpper || (nearLower === nearUpper && raw < values[0]) ? 0 : 1;
}

/**
 * Value a key press asks for (before snapping and range limits), or `null` for other keys.
 * `flip` reverses the horizontal arrows in RTL: they follow the visual direction.
 */
export function keyTarget(
  key: string,
  current: number,
  step: number,
  min: number,
  max: number,
  flip: boolean,
): number | null {
  const right = flip ? -step : step;
  const targets: Record<string, number> = {
    ArrowRight: current + right,
    ArrowUp: current + step,
    ArrowLeft: current - right,
    ArrowDown: current - step,
    PageUp: current + step * 10,
    PageDown: current - step * 10,
    Home: min,
    End: max,
  };
  return targets[key] ?? null;
}

/** Thumb values: numbers clamped to the bounds, a range sorted (a single value is duplicated). */
export function normalizeValues(raw: unknown, range: boolean, min: number, max: number): number[] {
  const nums = (Array.isArray(raw) ? raw : [raw, raw]).map((v) => clamp(Number(v) || 0, min, max));
  return range ? [Math.min(...nums), Math.max(...nums)] : [nums[0]];
}

/** Limits the new value of thumb `index` so that range thumbs cannot cross. */
export function limitThumb(next: number, index: number, values: number[]): number {
  if (values.length < 2) {
    return next;
  }
  return index === 0 ? Math.min(next, values[1]) : Math.max(next, values[0]);
}

/** Position of the pointer along the track from 0 (min) to 1 (max). */
export function pointerRatio(
  event: PointerEvent,
  rect: DOMRect,
  horizontal: boolean,
  rtl: boolean,
): number {
  if (!horizontal) {
    return clamp(1 - (event.clientY - rect.top) / rect.height, 0, 1);
  }
  const ratio = clamp((event.clientX - rect.left) / rect.width, 0, 1);
  return rtl ? 1 - ratio : ratio;
}
