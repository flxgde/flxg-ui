// Build-time check for the showcase theme designer: every `--fx-*` token declared in theme.css must be listed in
// `THEME_TOKENS` (pages/theme-designer/theme-tokens.ts) and vice versa, so new tokens cannot be forgotten.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const CSS = 'projects/ui/styles/theme.css';
const OPTIONAL = 'projects/showcase/src/app/pages/theme-designer/optional-tokens.ts';
const THEMES = 'projects/ui/styles/themes';
const TOKENS = 'projects/showcase/src/app/pages/theme-designer/theme-tokens.ts';

/** Throws with all problems found. `root` is the repository root. */
export function checkThemeTokens(root) {
  const css = readFileSync(join(root, CSS), 'utf8');
  const declared = new Set(
    [...css.matchAll(/^\s*(?:\*\s+hook\s+)?(--fx-[\w-]+)\s*:/gm)].map((m) => m[1]),
  );

  // The list is built with helpers: `colors('a', 'b')` -> --fx-a, --fx-b and `token('a', kind)` -> --fx-a.
  const source =
    readFileSync(join(root, TOKENS), 'utf8').split('export const THEME_TOKENS')[1] ?? '';
  const listed = new Set();
  for (const [, args] of source.matchAll(/colors\(([^)]*)\)/g)) {
    for (const [, name] of args.matchAll(/'([\w-]+)'/g)) listed.add(`--fx-${name}`);
  }
  for (const [, name] of source.matchAll(/token\('([\w-]+)'/g)) listed.add(`--fx-${name}`);

  // Optional tokens: read with a fallback in theme.css or set by a preset, but not declared in theme.css.
  const optionalSource = readFileSync(join(root, OPTIONAL), 'utf8');
  const list = /const OPTIONAL_NAMES = \[([^\]]*)\]/.exec(optionalSource)?.[1] ?? '';
  const optional = new Set([...list.matchAll(/'([\w-]+)'/g)].map((m) => `--fx-${m[1]}`));
  const used = new Set([...css.matchAll(/var\(\s*(--fx-[\w-]+)\s*,/g)].map((m) => m[1]));
  for (const file of readdirSync(join(root, THEMES)).filter((f) => f.endsWith('.css'))) {
    const text = readFileSync(join(root, THEMES, file), 'utf8');
    for (const [, name] of text.matchAll(/^\s*(--fx-[\w-]+)\s*:/gm)) used.add(name);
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
