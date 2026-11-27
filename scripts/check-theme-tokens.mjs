// Build-time check for the showcase theme designer: every `--fx-*` token declared in theme.css must be listed in
// `THEME_TOKENS` (pages/theme-designer/theme-tokens.ts) and vice versa, so new tokens cannot be forgotten.
// Tokens read with a fallback (theme.css, severity tokens in library sources) or set by a preset (themes/*.css) must
// be declared in theme.css or listed as optional (pages/theme-designer/optional-tokens.ts).
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const CSS = 'projects/ui/styles/theme.css';
const OPTIONAL = 'projects/showcase/src/app/pages/theme-designer/optional-tokens.ts';
const THEMES = 'projects/ui/styles/themes';
const LIB = 'projects/ui';
const TOKENS = 'projects/showcase/src/app/pages/theme-designer/theme-tokens.ts';
/** Library sources are scanned for these only: per-component hooks (`--fx-card-radius`, …) are out of scope. */
const SEVERITY_TOKEN = /^--fx-(primary|secondary|success|info|warn|danger)-/;

const stripComments = (text) =>
  text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');

/** All library `.ts` files except specs and node_modules. */
function libraryFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const path = join(dir, e.name);
    if (e.isDirectory()) return e.name === 'node_modules' ? [] : libraryFiles(path);
    return e.name.endsWith('.ts') && !e.name.endsWith('.spec.ts') ? [path] : [];
  });
}

const fallbackReads = (text) =>
  [...stripComments(text).matchAll(/var\(\s*(--fx-[\w-]+)\s*,/g)].map((m) => m[1]);

/** Throws with all problems found. `root` is the repository root. */
export function checkThemeTokens(root) {
  const css = readFileSync(join(root, CSS), 'utf8');
  // The comment "hook --fx-x: …" lines declare tokens on purpose, so `declared` reads the raw text.
  const declared = new Set(
    [...css.matchAll(/^\s*(?:\*\s+hook\s+)?(--fx-[\w-]+)\s*:/gm)].map((m) => m[1]),
  );

  // The list is built with helpers: `colors('a', 'b')` -> --fx-a, --fx-b and `token('a', kind)` -> --fx-a.
  const source =
    stripComments(readFileSync(join(root, TOKENS), 'utf8')).split('export const THEME_TOKENS')[1] ??
    '';
  const listed = new Set();
  for (const [, args] of source.matchAll(/colors\(([^)]*)\)/g)) {
    for (const [, name] of args.matchAll(/'([\w-]+)'/g)) listed.add(`--fx-${name}`);
  }
  for (const [, name] of source.matchAll(/token\('([\w-]+)'/g)) listed.add(`--fx-${name}`);

  const optionalSource = stripComments(readFileSync(join(root, OPTIONAL), 'utf8'));
  const list = /const OPTIONAL_NAMES = \[([^\]]*)\]/.exec(optionalSource)?.[1] ?? '';
  const optional = new Set([...list.matchAll(/'([\w-]+)'/g)].map((m) => `--fx-${m[1]}`));

  const used = new Set(fallbackReads(css));
  for (const file of readdirSync(join(root, THEMES)).filter((f) => f.endsWith('.css'))) {
    const text = stripComments(readFileSync(join(root, THEMES, file), 'utf8'));
    for (const [, name] of text.matchAll(/^\s*(--fx-[\w-]+)\s*:/gm)) used.add(name);
  }
  for (const file of libraryFiles(join(root, LIB))) {
    for (const name of fallbackReads(readFileSync(file, 'utf8'))) {
      if (SEVERITY_TOKEN.test(name)) used.add(name);
    }
  }
  // `button-radius` is a component hook, but a preset sets it, so the themes scan above already covers it.

  // The `-text` mix percentages of optional-tokens.ts must match the mapping in theme.css.
  const mixProblems = [];
  const mixes = /const TEXT_MIX[^=]*=\s*\{([^}]*)\}/.exec(optionalSource)?.[1] ?? '';
  for (const [, severity, percent] of mixes.matchAll(/(\w+):\s*(\d+)/g)) {
    const mapping = new RegExp(
      `--color-fx-${severity}-text:\\s*var\\(\\s*--fx-${severity}-text,\\s*color-mix\\(in oklab,\\s*var\\(--fx-${severity}\\)\\s*(\\d+)%`,
    ).exec(stripComments(css));
    if (!mapping || mapping[1] !== percent)
      mixProblems.push(
        `TEXT_MIX ${severity}: ${percent}% does not match theme.css (${mapping ? mapping[1] + '%' : 'mapping not found'})`,
      );
  }

  const problems = [
    ...[...used]
      .filter((t) => !declared.has(t) && !optional.has(t))
      .map(
        (t) =>
          `${t} is used with a fallback or set by a preset but is neither in theme.css nor optional`,
      ),
    ...[...optional]
      .filter((t) => declared.has(t))
      .map((t) => `${t} is optional but declared in theme.css (remove it from OPTIONAL_NAMES)`),
    ...[...optional]
      .filter((t) => !used.has(t))
      .map((t) => `${t} is optional but nobody reads it with a fallback or sets it in a preset`),
    ...mixProblems,
    ...[...declared]
      .filter((t) => !listed.has(t))
      .map((t) => `${t} is in theme.css but not in THEME_TOKENS`),
    ...[...listed]
      .filter((t) => !declared.has(t))
      .map((t) => `${t} is in THEME_TOKENS but not in theme.css`),
  ];
  if (problems.length)
    throw new Error(`Theme tokens are inconsistent:\n- ${problems.join('\n- ')}`);
}
