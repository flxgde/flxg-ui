/** Number of decimals of a number (`0.25` → 2); used to avoid float noise like `0.30000000000000004`. */
export function decimals(n: number): number {
  const [mantissa, exponent] = String(n).split('e-');
  const own = mantissa.split('.')[1]?.length ?? 0;
  return own + (exponent ? Number(exponent) : 0);
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * Snaps `value` to the nearest `min + n * step` inside `[min, max]`, rounded to the step's precision.
 * Like a native range input, the last reachable value is the last step below `max` when `step` does
 * not divide the range.
 */
export function snap(value: number, min: number, max: number, step: number): number {
  const last = min + Math.floor((max - min) / step + 1e-9) * step;
  const stepped = min + Math.round((value - min) / step) * step;
  const digits = Math.max(decimals(step), decimals(min));
  return clamp(Number(stepped.toFixed(digits)), min, Number(last.toFixed(digits)));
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

/** Marks a drag that started on a range whose thumbs share one value: the first move picks the thumb. */
export const UNDECIDED = -1;

/** Thumb dragged after a pointerdown; `onThumb` is the `data-thumb` of the pressed thumb, if any. */
export function dragStartThumb(onThumb: string | null | undefined, raw: number, values: number[]) {
  if (onThumb == null) return nearestThumb(raw, values);
  return values[0] === values[1] ? UNDECIDED : Number(onThumb);
}

/** Resolves an undecided drag once the snapped pointer value left the shared value `at`; other drags stay. */
export function undecidedThumb(dragging: number, value: number, at: number): number {
  if (dragging !== UNDECIDED) return dragging;
  return value === at ? UNDECIDED : value < at ? 0 : 1;
}

/** Position of the pointer along the track from 0 (min) to 1 (max); `null` for a track without size. */
export function pointerRatio(
  event: PointerEvent,
  rect: DOMRect,
  horizontal: boolean,
  rtl: boolean,
): number | null {
  if (!(horizontal ? rect.width : rect.height)) {
    return null;
  }
  if (!horizontal) {
    return clamp(1 - (event.clientY - rect.top) / rect.height, 0, 1);
  }
  const ratio = clamp((event.clientX - rect.left) / rect.width, 0, 1);
  return rtl ? 1 - ratio : ratio;
}

/** `numberAttribute` for a step: positive numbers only, otherwise 1. */
export function stepAttribute(value: unknown): number {
  const step = Number(value);
  return step > 0 ? step : 1;
}

/** Normalizes a value written by a form: numbers or a `[from, to]` tuple, anything else becomes 0. */
export function coerceSliderValue(value: unknown): number | [number, number] {
  if (Array.isArray(value)) {
    return [Number(value[0]) || 0, Number(value[1]) || 0];
  }
  return Number(value) || 0;
}
