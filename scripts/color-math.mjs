// Color math for scripts/check-contrast.mjs: OKLCH -> OKLab -> linear sRGB -> WCAG contrast. No dependencies.

/** `oklch(L C H)`, `black` or `white` -> OKLab [L, a, b]. */
export function parseColor(value) {
  if (value === 'black') return [0, 0, 0];
  if (value === 'white') return [1, 0, 0];
  const m = value.match(/^oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\)$/);
  if (!m)
    throw new Error(`Cannot parse "${value}" (expected a plain oklch(L C H), black or white)`);
  const [, l, c, h] = m.map(Number);
  return [l, c * Math.cos((h * Math.PI) / 180), c * Math.sin((h * Math.PI) / 180)];
}

/** color-mix(in oklab, a p%, b) is a linear interpolation of the OKLab coordinates. */
export const mix = (a, p, b) => a.map((v, i) => (v * p) / 100 + (b[i] * (100 - p)) / 100);

/** OKLab -> linear sRGB, clamped. The matrix output is already linear, so no gamma decoding. */
function toLinear([L, a, b]) {
  const [l, m, s] = [
    L + 0.3963377774 * a + 0.2158037573 * b,
    L - 0.1055613458 * a - 0.0638541728 * b,
    L - 0.0894841775 * a - 1.291485548 * b,
  ].map((v) => v ** 3);
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((v) => Math.min(1, Math.max(0, v)));
}
const encode = (v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);
const decode = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);

/** A color with alpha over a surface; browsers blend in gamma-encoded sRGB. Returns `{ rgb }` (linear). */
export const over = (color, alpha, surface) => ({
  rgb: toLinear(color).map((v, i) =>
    decode(alpha * encode(v) + (1 - alpha) * encode(toLinear(surface)[i])),
  ),
});

/** Relative luminance of an OKLab color or an `{ rgb }` result of `over`. */
export function luminance(c) {
  const [r, g, b] = Array.isArray(c) ? toLinear(c) : c.rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function ratio(c1, c2) {
  const [hi, lo] = [luminance(c1), luminance(c2)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
