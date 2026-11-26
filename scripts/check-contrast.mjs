// Build-time WCAG AA check of the default theme and the showcase accent presets, light and dark. Per severity:
// contrast text on the base color and on its solid hover/active shades, the derived text color on the page, muted and
// emphasis surfaces, hover/active tints and subtle tints (4.5:1), the base color as graphic on the page (3:1).
// Mix percentages are the ones of the components (tag.ts 14 %, message.styles.ts 12 %, button.styles.ts hover 85 % /
// 72 % and tints 10 % / 18 %); the text mix percentage and target are read from theme.css. No dependencies.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { mix, over, parseColor, ratio } from './color-math.mjs';

export { ratio };

const CSS = 'projects/ui/styles/theme.css';
const PRESETS = 'projects/showcase/src/app/theme-presets.ts';
const SEVERITIES = ['primary', 'secondary', 'success', 'info', 'warn', 'danger'];
const [MIN, MIN_GRAPHIC] = [4.5, 3];
/** Opaque oklab mixes with --fx-bg: [label, severity %]. */
const TINTS = [
  ['tag tint', 14],
  ['message tint', 12],
];
/** Button outlined/text hover and active backgrounds: severity color with this alpha over the surface. */
const ALPHA_TINTS = [
  ['hover tint', 0.1],
  ['active tint', 0.18],
];
const SOLID_STATES = [
  ['hover', 85],
  ['active', 72],
];

/** Declared color tokens of the first block with this selector. */
function tokensOf(css, selector) {
  const block = css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .match(new RegExp(`${selector}\\s*\\{([^}]*)\\}`));
  if (!block) throw new Error(`No ${selector} block found in theme.css`);
  return Object.fromEntries(
    [...block[1].matchAll(/(--fx-[\w-]+)\s*:\s*(oklch\([^)]*\)|black|white)\s*;/g)].map((m) => [
      m[1],
      m[2],
    ]),
  );
}

/**
 * All measurements of one mode: `{ label, ratio, min }[]`. `mixes` maps a severity to its text mix percentage.
 * Text: derived (or pinned) color mixed with the mode's `--fx-text-mix`.
 */
export function measure(tokens, mixes) {
  const get = (name) => parseColor(tokens[name] ?? fail(name));
  const [bg, fg, target] = [get('--fx-bg'), get('--fx-fg'), get('--fx-text-mix')];
  const surfaces = [
    ['on bg', () => bg],
    ['on bg-muted', () => get('--fx-bg-muted')],
    ['on bg-emphasis', () => get('--fx-bg-emphasis')],
    ...ALPHA_TINTS.map(([name, a]) => [`on ${name}`, (base) => over(base, a, bg)]),
    ...TINTS.map(([name, pct]) => [`on ${name}`, (base) => mix(base, pct, bg)]),
  ];
  return SEVERITIES.flatMap((sev) => {
    const [base, contrast] = [get(`--fx-${sev}`), get(`--fx-${sev}-contrast`)];
    const text = tokens[`--fx-${sev}-text`]
      ? get(`--fx-${sev}-text`)
      : mix(base, mixes[sev], target);
    const shade = tokens[`--fx-${sev}-shade`] ? get(`--fx-${sev}-shade`) : fg;
    return [
      ['solid', ratio(contrast, base)],
      ...SOLID_STATES.map(([name, pct]) => [
        `solid ${name}`,
        ratio(contrast, mix(base, pct, shade)),
      ]),
      ['graphic on bg', ratio(base, bg), MIN_GRAPHIC],
      ...surfaces.map(([name, surface]) => [`text ${name}`, ratio(text, surface(base))]),
    ].map(([label, value, min = MIN]) => ({ label: `${sev} ${label}`, ratio: value, min }));
  });
}

const fail = (name) => {
  throw new Error(`${name} is missing in theme.css`);
};

/** Throws when a combination of the default theme or a preset is below its minimum. `root` is the repo root. */
export function checkContrast(root) {
  const css = readFileSync(join(root, CSS), 'utf8');
  const mixes = Object.fromEntries(
    SEVERITIES.map((sev) => {
      const pct = Number(
        css.match(new RegExp(`--color-fx-${sev}-text:[^;]*?var\\(--fx-${sev}\\) (\\d+)%`))?.[1],
      );
      return pct ? [sev, pct] : fail(`--color-fx-${sev}-text mix`);
    }),
  );
  const light = tokensOf(css, ":root,\\s*\\.light,\\s*\\[data-theme='light'\\]");
  // A mode inherits the tokens it does not redeclare from :root.
  const modes = {
    light,
    dark: { ...light, ...tokensOf(css, "\\.dark,\\s*\\[data-theme='dark'\\]") },
  };
  const presets = [
    ...readFileSync(join(root, PRESETS), 'utf8').matchAll(
      /label: '([^']+)', light: '([^']+)', dark: '([^']+)'/g,
    ),
  ];
  if (!presets.length) throw new Error(`No accent presets found in ${PRESETS}`);
  const problems = [];
  const run = (mode, label, tokens, only) => {
    for (const r of measure(tokens, mixes)) {
      if (r.ratio < r.min && (!only || r.label.startsWith(only))) {
        problems.push(`${mode} ${label}: ${r.label} is ${r.ratio.toFixed(2)}:1 (min ${r.min}:1)`);
      }
    }
  };
  for (const [mode, tokens] of Object.entries(modes)) {
    run(mode, 'default', tokens);
    for (const [, label, l, d] of presets)
      run(
        mode,
        `preset ${label}`,
        { ...tokens, '--fx-primary': mode === 'light' ? l : d },
        'primary',
      );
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
