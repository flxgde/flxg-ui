/** sRGB color, channels 0-255. */
export interface Rgb {
  r: number;
  g: number;
  b: number;
}

let context: CanvasRenderingContext2D | null | undefined;

/**
 * Resolves any CSS color (`oklch(...)`, `color-mix(...)`, `var(--x)`, named) as it looks inside `host`
 * to sRGB, or `null` for an invalid value. The browser's canvas does the color space conversion; alpha is dropped.
 */
export function resolveColor(host: HTMLElement, value: string): Rgb | null {
  const span = host.ownerDocument.createElement('span');
  span.style.color = value;
  if (!span.style.color) return null;
  host.appendChild(span);
  const computed = getComputedStyle(span).color;
  span.remove();
  context ??= host.ownerDocument.createElement('canvas').getContext('2d', {
    willReadFrequently: true,
  });
  if (!context) return null;
  context.clearRect(0, 0, 1, 1);
  context.fillStyle = computed;
  context.fillRect(0, 0, 1, 1);
  const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
  return { r, g, b };
}

/** `#rrggbb`, the format of `<input type="color">`. */
export const toHex = ({ r, g, b }: Rgb): string =>
  '#' + [r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('');

const luminance = ({ r, g, b }: Rgb): number => {
  const [lr, lg, lb] = [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
};

/** WCAG contrast ratio (1 to 21). */
export function contrastRatio(a: Rgb, b: Rgb): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
