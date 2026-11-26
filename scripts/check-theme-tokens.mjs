// Build-time check for the showcase theme designer: every `--fx-*` token declared in theme.css must be listed in
// `THEME_TOKENS` (pages/theme-designer/theme-tokens.ts) and vice versa, so new tokens cannot be forgotten.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const CSS = 'projects/ui/styles/theme.css';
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

  const problems = [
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
