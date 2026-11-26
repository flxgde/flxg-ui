// Build-time WCAG AA check of the default theme and the showcase accent presets, light and dark: per severity the
// contrast text on the base color (solid), the derived text color on the page, muted/emphasis surfaces, button
// hover/active tints and subtle tints (4.5:1), and the base color as graphic on the page (3:1). The mix percentages
// are the ones of the components (tag.ts 14 %, message.styles.ts 12 %, button.styles.ts 10/18 %); the text mix is
// read from theme.css. No dependencies.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const CSS = 'projects/ui/styles/theme.css';
const PRESETS = 'projects/showcase/src/app/theme-presets.ts';
const SEVERITIES = ['primary', 'secondary', 'success', 'info', 'warn', 'danger'];
const MIN = 4.5;
const MIN_GRAPHIC = 3;
/** Button outlined/text hover and active backgrounds (button.styles.ts): severity color over --fx-bg. */
const INTERACTION_TINTS = [
  ['hover', 10],
  ['active', 18],
];
/** Subtle variants (tag.ts 14 %, message.styles.ts 12 %): [label, background tint %]. The text is the derived text color. */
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

/**
 * All measurements of one mode: `{ label, ratio, min }[]`. Text (derived or pinned) must reach 4.5:1 on the page,
 * muted/emphasis surfaces, the button hover/active tints and the subtle tints; the base color as graphic 3:1.
 */
export function measure(tokens, textMix) {
  const get = (name) => parseOklch(tokens[name] ?? fail(name));
  const results = [];
  const [bg, fg] = [get('--fx-bg'), get('--fx-fg')];
  const surfaces = [
    ['on bg', () => bg],
    ['on bg-muted', () => get('--fx-bg-muted')],
    ['on bg-emphasis', () => get('--fx-bg-emphasis')],
    ...INTERACTION_TINTS.map(([name, pct]) => [`on ${name} tint`, (base) => mix(base, pct, bg)]),
    ...SUBTLE.map(([name, pct]) => [`on ${name} tint`, (base) => mix(base, pct, bg)]),
  ];
  for (const sev of SEVERITIES) {
    const base = get(`--fx-${sev}`);
    const text = tokens[`--fx-${sev}-text`] ? get(`--fx-${sev}-text`) : mix(base, textMix, fg);
    const add = (label, value, min = MIN) =>
      results.push({ label: `${sev} ${label}`, ratio: value, min });
    add('solid', ratio(get(`--fx-${sev}-contrast`), base));
    add('graphic on bg', ratio(base, bg), MIN_GRAPHIC);
    for (const [name, surface] of surfaces) add(`text ${name}`, ratio(text, surface(base)));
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
  const presets = readFileSync(join(root, PRESETS), 'utf8');
  const problems = [];
  const run = (mode, label, tokens, only) => {
    for (const r of measure(tokens, textMix)) {
      if (only && !r.label.startsWith(only)) continue;
      if (r.ratio < r.min)
        problems.push(`${mode} ${label}: ${r.label} is ${r.ratio.toFixed(2)}:1 (min ${r.min}:1)`);
    }
  };
  for (const [mode, tokens] of Object.entries(modes)) {
    run(mode, 'default', tokens);
    for (const [, label, light, dark] of presets.matchAll(
      /label: '(\w+)', light: '([^']+)', dark: '([^']+)'/g,
    )) {
      run(
        mode,
        `preset ${label}`,
        { ...tokens, '--fx-primary': mode === 'light' ? light : dark },
        'primary',
      );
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
