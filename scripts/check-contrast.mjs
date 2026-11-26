// Build-time WCAG check of the default theme, the showcase accent presets and the theme presets (themes/*.css), light
// and dark, including the 1.4.11 checks (control borders and focus rings, 3:1). Per severity:
// contrast text on the base color and on its solid hover/active shades, the derived text color on the page, muted and
// emphasis surfaces, hover/active tints and subtle tints (4.5:1), the base color as graphic on the page (3:1).
// Mix percentages are the ones of the components (tag.ts 14 %, message.styles.ts 12 %, button.styles.ts hover 85 % /
// 72 % and tints 10 % / 18 %); the text mix percentage and target are read from theme.css. No dependencies.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { mix, over, parseColor, ratio } from './color-math.mjs';

export { ratio };

const CSS = 'projects/ui/styles/theme.css';
const PRESETS = 'projects/showcase/src/app/theme-presets.ts';
const THEMES_DIR = 'projects/ui/styles/themes';
const SEVERITIES = ['primary', 'secondary', 'success', 'info', 'warn', 'danger'];
const [MIN, MIN_GRAPHIC] = [4.5, 3];
const GRAPHIC_SEVERITIES = ['primary', 'danger'];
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

/** Color tokens declared in a block body, plus the raised overlay and the tab colors (plain oklch values). */
function declared(body) {
  return Object.fromEntries(
    [...body.matchAll(/(--fx-[\w-]+)\s*:\s*(oklch\([^)]*\)|black|white)\s*;/g)].map((m) => [
      m[1],
      m[2],
    ]),
  );
}

/** Every declaration of a block body as `raw:--name` -> value, for tokens that reference others (var, color-mix). */
const rawDeclared = (body) =>
  Object.fromEntries(
    [...body.matchAll(/(--fx-[\w-]+)\s*:\s*([^;]+);/g)].map((m) => [`raw:${m[1]}`, m[2].trim()]),
  );

const stripComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '');

/** Declared color tokens of the first block with this selector. */
function tokensOf(css, selector) {
  const block = stripComments(css).match(new RegExp(`${selector}\\s*\\{([^}]*)\\}`));
  if (!block) throw new Error(`No ${selector} block found in theme.css`);
  return { ...declared(block[1]), ...rawDeclared(block[1]) };
}

/**
 * A preset file has a light block (selector starts with the scope attribute) and a dark block (starts with `:is(`).
 * Returns `{ name, light, dark, overlay }`: the tokens of both blocks and the stops `[color, alpha]` of each block's
 * `--fx-raised-bg-image` (the dark block falls back to the light one).
 */
function parsePreset(file, css) {
  const blocks = [...stripComments(css).matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => [
    m[1].trim().replace(/^@layer fx-theme\s*/, ''),
    m[2],
  ]);
  const name =
    stripComments(css).match(/\[data-fx-theme='([^']+)'\]/)?.[1] ?? fail(`${file} scope`);
  const [light, dark] = [
    blocks.find(([sel]) => sel.startsWith('[data-fx-theme')),
    blocks.find(([sel]) => sel.startsWith(':is(')),
  ];
  if (!light || !dark) throw new Error(`${file}: expected a light and a dark block`);
  const stops = (body) =>
    [...body.matchAll(/--fx-raised-bg-image:\s*linear-gradient\(([^;]*)\)\s*;/g)].flatMap((m) => {
      const found = [...m[1].matchAll(/oklch\(([\d.]+) ([\d.]+) ([\d.]+) \/ ([\d.]+)\)/g)].map(
        (c) => [`oklch(${c[1]} ${c[2]} ${c[3]})`, Number(c[4])],
      );
      // Stops must be plain `oklch(L C H / alpha)`, otherwise the overlay would silently go unchecked.
      if (!found.length) throw new Error(`${file}: cannot parse the stops of --fx-raised-bg-image`);
      return found;
    });
  // `/* contrast-exception: <severity> graphic <light|dark> */` allows that severity as a graphic below 3:1.
  const exceptions = [
    ...css.matchAll(/\/\*\s*contrast-exception:\s*(\w+) graphic (light|dark)\s*\*\//g),
  ].map((m) => ({ sev: m[1], mode: m[2] }));
  const [lightStops, darkStops] = [stops(light[1]), stops(dark[1])];
  return {
    name,
    light: { ...declared(light[1]), ...rawDeclared(light[1]) },
    dark: { ...declared(dark[1]), ...rawDeclared(dark[1]) },
    exceptions,
    overlay: { light: lightStops, dark: darkStops.length ? darkStops : lightStops },
  };
}

/** Color of a token: a plain oklch value, var(--x) or color-mix(in oklab, <ref> N%, <ref>); null when not declared. */
function resolve(tokens, ref) {
  const name = ref.match(/^var\((--fx-[\w-]+)\)$/)?.[1] ?? ref;
  if (name === 'black' || name === 'white' || name.startsWith('oklch(')) return parseColor(name);
  const value = tokens[name] ?? tokens[`raw:${name}`];
  if (value === undefined) return null;
  if (value.startsWith('oklch(') || value === 'black' || value === 'white')
    return parseColor(value);
  const m = value.match(
    /^color-mix\(in oklab,\s*(\S+(?:\([^)]*\))?)\s+(\d+)%,\s*(\S+(?:\([^)]*\))?)\)$/,
  );
  if (m) return mix(resolve(tokens, m[1]), Number(m[2]), resolve(tokens, m[3]));
  const v = value.match(/^var\((--fx-[\w-]+)\)$/);
  return v ? resolve(tokens, v[1]) : null;
}

/** Focus ring over the selected table row tint (primary-subtle) and over a filled active tab (own ring hook). */
function onFilled(tokens, ring, alpha) {
  const [primary, bg] = [resolve(tokens, '--fx-primary'), resolve(tokens, '--fx-bg')];
  const tabBg = resolve(tokens, '--fx-tab-active-bg');
  const tabRing = tokens['raw:--fx-tab-active-ring']
    ? resolve(tokens, '--fx-tab-active-ring')
    : null;
  return [
    {
      label: 'focus ring on selected row',
      ratio: ratio(over(ring, alpha, mix(primary, 12, bg)), mix(primary, 12, bg)),
      min: MIN_GRAPHIC,
    },
    ...(tabBg
      ? [
          {
            label: 'focus ring on active tab',
            ratio: ratio(tabRing ? over(tabRing, 1, tabBg) : over(ring, alpha, tabBg), tabBg),
            min: MIN_GRAPHIC,
          },
        ]
      : []),
  ];
}

/** WCAG 1.4.11 for form control borders and the focus ring (min 3:1, no exceptions). */
function measureControls(tokens, mixes) {
  // The sunken level falls back to bg-muted (sortable table headers).
  const surfaces = ['control-bg', 'bg', 'page-bg', 'sunken-bg']
    .map((n) => [
      n,
      resolve(tokens, `--fx-${n}`) ?? (n === 'sunken-bg' ? resolve(tokens, '--fx-bg-muted') : null),
    ])
    .filter(([, c]) => c);
  const border = resolve(tokens, '--fx-control-border');
  const ringRaw = tokens['raw:--fx-ring-color'];
  if (!ringRaw) fail('--fx-ring-color');
  const m = ringRaw.match(
    /^color-mix\(in oklab,\s*var\((--fx-[\w-]+)\)\s+(\d+)%,\s*transparent\)$/,
  );
  const [ringRef, alpha] = m
    ? [m[1], Number(m[2]) / 100]
    : [(ringRaw.match(/var\((--fx-[\w-]+)\)/) ?? fail('--fx-ring-color value'))[1], 1];
  // The derived primary text color (no --fx-primary-text pinned) is a mix with --fx-text-mix.
  const ring =
    resolve(tokens, ringRef) ??
    mix(resolve(tokens, '--fx-primary'), mixes.primary, resolve(tokens, '--fx-text-mix'));
  return [
    ...surfaces.map(([n, c]) => ({
      label: `control border on ${n}`,
      ratio: ratio(border, c),
      min: MIN_GRAPHIC,
    })),
    ...surfaces
      .filter(([n]) => n !== 'control-bg')
      .map(([n, c]) => ({
        label: `focus ring on ${n}`,
        ratio: ratio(over(ring, alpha, c), c),
        min: MIN_GRAPHIC,
      })),
    ...onFilled(tokens, ring, alpha),
  ];
}

/**
 * All measurements of one mode: `{ label, ratio, min }[]`. `mixes` maps a severity to its text mix percentage.
 * Text: derived (or pinned) color mixed with the mode's `--fx-text-mix`.
 */
export function measure(tokens, mixes, overlay = []) {
  const get = (name) => parseColor(tokens[name] ?? fail(name));
  const [bg, fg, target] = [get('--fx-bg'), get('--fx-fg'), get('--fx-text-mix')];
  const surfaces = [
    ['on bg', () => bg],
    ['on bg-muted', () => get('--fx-bg-muted')],
    ['on bg-emphasis', () => get('--fx-bg-emphasis')],
    ...ALPHA_TINTS.map(([name, a]) => [`on ${name}`, (base) => over(base, a, bg)]),
    ...TINTS.map(([name, pct]) => [`on ${name}`, (base) => mix(base, pct, bg)]),
  ];
  // Presets add the page background and the sunken level; graphics are checked on all plain surfaces.
  const plain = ['page-bg', 'sunken-bg'].filter((n) => tokens[`--fx-${n}`]);
  const extra = plain.map((n) => [`on ${n}`, () => get(`--fx-${n}`)]);
  return [
    ...measureControls(tokens, mixes),
    ...SEVERITIES.flatMap((sev) => {
      const [base, contrast] = [get(`--fx-${sev}`), get(`--fx-${sev}-contrast`)];
      const text = tokens[`--fx-${sev}-text`]
        ? get(`--fx-${sev}-text`)
        : mix(base, mixes[sev], target);
      const shade = tokens[`--fx-${sev}-shade`] ? get(`--fx-${sev}-shade`) : fg;
      // Raised overlay: the gradient's lightest and darkest stop over the solid and hover colors.
      const raised = overlay.flatMap(([color, alpha], i) =>
        [
          ['', base],
          [' hover', mix(base, 85, shade)],
        ].map(([state, surface]) => [
          `solid${state} raised stop ${i + 1}`,
          ratio(contrast, over(parseColor(color), alpha, surface)),
        ]),
      );
      return [
        ...raised,
        ['solid', ratio(contrast, base)],
        ...SOLID_STATES.map(([name, pct]) => [
          `solid ${name}`,
          ratio(contrast, mix(base, pct, shade)),
        ]),
        // Standalone graphics in the plain base color (checked checkbox/radio/toggle, progress bar, invalid border)
        // exist for primary and danger only. Outlined borders and status icons use the text color (4.5:1 below),
        // everything else carries text or is redundant (toast stripe).
        ...(GRAPHIC_SEVERITIES.includes(sev)
          ? [
              ['graphic on bg', ratio(base, bg), MIN_GRAPHIC],
              ...extra.map(([name, surface]) => [
                `graphic ${name}`,
                ratio(base, surface()),
                MIN_GRAPHIC,
              ]),
            ]
          : []),
        ...[...surfaces, ...extra].map(([name, surface]) => [
          `text ${name}`,
          ratio(text, surface(base)),
        ]),
      ].map(([label, value, min = MIN]) => ({ label: `${sev} ${label}`, ratio: value, min }));
    }),
  ];
}

/** The accent that is a preset's own primary (mirrors `presetAccent` in theme-presets.ts). */
const ownAccent = (name) => (name === 'theme relief' ? 'Amber' : 'Blue');

/** Accents that are below 3:1 as a graphic on light surfaces by design (the bright amber, see relief.css). */
const ACCENT_EXCEPTIONS = [{ accent: 'Amber', sev: 'primary', mode: 'light' }];

/** Accent presets of the showcase: `{ label, light, dark }` with `primary`, `contrast`, `shade` and optional `text`. */
function parseAccents(ts) {
  const list = ts.slice(ts.indexOf('PRIMARY_PRESETS'));
  const accents = [
    ...list.matchAll(/label: '([^']+)',\s*light: \{([^}]*)\},\s*dark: \{([^}]*)\}/g),
  ].map(([, label, light, dark]) => {
    const tokens = (body) =>
      Object.fromEntries([...body.matchAll(/(\w+): '([^']+)'/g)].map((m) => [m[1], m[2]]));
    return { label, light: tokens(light), dark: tokens(dark) };
  });
  if (!accents.length) throw new Error(`No accent presets found in ${PRESETS}`);
  return accents;
}

/** The showcase's PRESET_PRIMARY copy must equal each theme's own --fx-primary. */
function presetPrimaryDrift(root, contexts) {
  const ts = readFileSync(join(root, PRESETS), 'utf8');
  const copy = ts.slice(ts.indexOf('PRESET_PRIMARY'));
  const names = { default: 'Default' };
  const problems = [];
  for (const ctx of contexts) {
    const label =
      names[ctx.name] ?? ctx.name.replace('theme ', '').replace(/^./, (c) => c.toUpperCase());
    const m = copy.match(new RegExp(`${label}: \\['([^']+)', '([^']+)'\\]`));
    if (!m) {
      problems.push(`PRESET_PRIMARY in ${PRESETS} has no entry for "${label}"`);
      continue;
    }
    ['light', 'dark'].forEach((mode, i) => {
      const actual = ctx.modes[mode]['--fx-primary'];
      if (m[i + 1] !== actual)
        problems.push(
          `PRESET_PRIMARY.${label} ${mode} is ${m[i + 1]} but the ${ctx.name} CSS has ${actual} (update ${PRESETS})`,
        );
    });
  }
  return problems;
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
  const derived = tokensOf(
    css,
    ":root,\\s*\\.light,\\s*\\[data-theme='light'\\],\\s*\\.dark,\\s*\\[data-theme='dark'\\]",
  );
  const light = { ...derived, ...tokensOf(css, ":root,\\s*\\.light,\\s*\\[data-theme='light'\\]") };
  // A mode inherits the tokens it does not redeclare from :root.
  const modes = {
    light,
    dark: { ...light, ...tokensOf(css, "\\.dark,\\s*\\[data-theme='dark'\\]") },
  };
  const accents = parseAccents(readFileSync(join(root, PRESETS), 'utf8'));
  const problems = [];
  const run = (mode, label, tokens, only, overlay, allowed = []) => {
    for (const r of measure(tokens, mixes, overlay)) {
      if (r.ratio < r.min && (!only || only.some((o) => r.label.startsWith(o)))) {
        if (allowed.some((a) => a.mode === mode && r.label.startsWith(`${a.sev} graphic`))) {
          console.log(`allowed exception: ${mode} ${label}: ${r.label} is ${r.ratio.toFixed(2)}:1`);
          continue;
        }
        problems.push(`${mode} ${label}: ${r.label} is ${r.ratio.toFixed(2)}:1 (min ${r.min}:1)`);
      }
    }
  };
  // Contexts: the default theme and every theme preset (a mode is the default theme with the preset's blocks on top).
  const contexts = [{ name: 'default', modes, exceptions: [], overlay: {} }];
  for (const file of readdirSync(join(root, THEMES_DIR)).filter((f) => f.endsWith('.css'))) {
    const preset = parsePreset(file, readFileSync(join(root, THEMES_DIR, file), 'utf8'));
    contexts.push({
      name: `theme ${preset.name}`,
      exceptions: preset.exceptions,
      overlay: preset.overlay,
      modes: {
        light: { ...modes.light, ...preset.light },
        dark: { ...modes.dark, ...preset.light, ...preset.dark },
      },
    });
  }
  for (const ctx of contexts) {
    for (const [mode, tokens] of Object.entries(ctx.modes)) {
      run(mode, ctx.name, tokens, undefined, ctx.overlay[mode], ctx.exceptions);
      const [tabBg, tabFg] = ['--fx-tab-active-bg', '--fx-tab-active-fg'].map((t) => tokens[t]);
      if (tabBg && tabFg && ratio(parseColor(tabFg), parseColor(tabBg)) < MIN)
        problems.push(`${mode} ${ctx.name}: active tab text is below ${MIN}:1`);
      // Every accent over this context: it replaces the primary, its contrast, shade and text (no pinned text left).
      for (const accent of accents) {
        if (accent.label === ownAccent(ctx.name)) continue; // writes nothing: checked as the theme itself
        const t = accent[mode];
        const over = { ...tokens, '--fx-primary': t.primary, '--fx-primary-contrast': t.contrast };
        over['--fx-primary-shade'] = t.shade;
        delete over['--fx-primary-text'];
        delete over['raw:--fx-primary-text'];
        if (t.text) over['--fx-primary-text'] = t.text;
        if (t.ring) over['raw:--fx-ring-color'] = t.ring;
        run(
          mode,
          `${ctx.name} + accent ${accent.label}`,
          over,
          ['primary', 'focus ring'],
          ctx.overlay[mode],
          [...ACCENT_EXCEPTIONS.filter((e) => e.accent === accent.label)],
        );
      }
    }
  }
  problems.push(...presetPrimaryDrift(root, contexts));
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
