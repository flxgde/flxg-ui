// Build-time WCAG AA check of the default theme: every severity must reach 4.5:1 for solid (contrast token on the
// base color), outlined (text token on --fx-bg) and subtle (tinted text on tinted bg) in light and dark mode.
// Colors are oklch() literals in theme.css; derived colors use the same color-mix() percentages as the components
// (tag.ts: 14 % bg, message.styles.ts: 12 % bg); text is the derived --_fx-c-text. No dependencies.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const CSS = 'projects/ui/styles/theme.css';
const SEVERITIES = ['primary', 'secondary', 'success', 'info', 'warn', 'danger'];
const MIN = 4.5;
/** Subtle variants: [label, background tint %]. The text is the derived text color. */
const SUBTLE = [
  ['subtle tag', 14],
  ['subtle message', 12],
];

/** oklch(L C H) -> OKLab [L, a, b]. */
function parseOklch(value) {
  const m = value.match(/^oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\)$/);
  if (!m) throw new Error(`Cannot parse "${value}" (expected a plain oklch(L C H) literal)`);
  const [, l, c, h] = m.map(Number);
  const rad = (h * Math.PI) / 180;
  return [l, c * Math.cos(rad), c * Math.sin(rad)];
}

/** color-mix(in oklab, a p%, b) is a linear interpolation of the OKLab coordinates. */
const mix = (a, p, b) => a.map((v, i) => (v * p) / 100 + (b[i] * (100 - p)) / 100);

/** OKLab -> relative luminance. The matrix output is already linear sRGB, so no gamma decoding. */
export function luminance([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const rgb = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((v) => Math.min(1, Math.max(0, v)));
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

export function ratio(c1, c2) {
  const [hi, lo] = [luminance(c1), luminance(c2)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Declared `--fx-*: oklch(…)` tokens of the first block with this selector. */
function tokensOf(css, selector) {
  const block = css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .match(new RegExp(`${selector}\\s*\\{([^}]*)\\}`));
  if (!block) throw new Error(`No ${selector} block found in theme.css`);
  const tokens = {};
  for (const [, name, value] of block[1].matchAll(/(--fx-[\w-]+)\s*:\s*(oklch\([^)]*\))\s*;/g)) {
    tokens[name] = value;
  }
  return tokens;
}

/** All measurements of one mode: `{ label, ratio }[]`. */
export function measure(tokens, textMix) {
  const get = (name) => parseOklch(tokens[name] ?? fail(name));
  const results = [];
  const [bg, fg] = [get('--fx-bg'), get('--fx-fg')];
  for (const sev of SEVERITIES) {
    const base = get(`--fx-${sev}`);
    const text = tokens[`--fx-${sev}-text`] ? get(`--fx-${sev}-text`) : mix(base, textMix, fg);
    results.push({ label: `${sev} solid`, ratio: ratio(get(`--fx-${sev}-contrast`), base) });
    results.push({ label: `${sev} outlined`, ratio: ratio(text, bg) });
    for (const [name, pct] of SUBTLE) {
      results.push({
        label: `${sev} ${name}`,
        ratio: ratio(text, mix(base, pct, bg)),
      });
    }
  }
  return results;
}

const fail = (name) => {
  throw new Error(`${name} is missing in theme.css`);
};

/** Throws when a combination of the default theme is below 4.5:1. `root` is the repository root. */
export function checkContrast(root) {
  const css = readFileSync(join(root, CSS), 'utf8');
  const textMix = Number(
    css.match(/--color-fx-primary-text:[^;]*?var\(--fx-primary\) (\d+)%/)?.[1],
  );
  if (!textMix) throw new Error('--color-fx-primary-text mix percentage not found in theme.css');
  const modes = {
    light: tokensOf(css, ":root,\\s*\\.light,\\s*\\[data-theme='light'\\]"),
    dark: tokensOf(css, "\\.dark,\\s*\\[data-theme='dark'\\]"),
  };
  const problems = [];
  for (const [mode, tokens] of Object.entries(modes)) {
    // Tokens a mode does not redeclare (e.g. an optional --fx-warn-text) are not inherited from light.
    for (const r of measure(tokens, textMix)) {
      if (r.ratio < MIN)
        problems.push(`${mode}: ${r.label} is ${r.ratio.toFixed(2)}:1 (min ${MIN}:1)`);
    }
  }
  if (problems.length) throw new Error(`Theme contrast below WCAG AA:\n- ${problems.join('\n- ')}`);
}

// Run as a script (prebuild): `node scripts/check-contrast.mjs`, exit code 1 on failure.
if (process.argv[1]?.endsWith('check-contrast.mjs')) {
  try {
    checkContrast(process.cwd());
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
