import type { ThemeToken, ThemeTokenGroup } from './theme-tokens';

/**
 * Names (without `--fx-`) of the tokens that `theme.css` reads with a fallback or that presets set, but that
 * `theme.css` does not declare. `scripts/check-theme-tokens.mjs` parses this literal list, so keep it a plain array
 * of strings. `warn-shade` is declared in theme.css (light warn) and therefore not listed here.
 */
const OPTIONAL_NAMES = [
  'primary-text',
  'secondary-text',
  'success-text',
  'info-text',
  'warn-text',
  'danger-text',
  'primary-shade',
  'secondary-shade',
  'success-shade',
  'info-shade',
  'danger-shade',
  'button-radius',
];

/**
 * Share (percent) of the severity color in the derived text color. `scripts/check-theme-tokens.mjs` compares it with
 * the `--color-fx-<severity>-text` mapping in theme.css.
 */
const TEXT_MIX: Record<string, number> = {
  primary: 65,
  secondary: 65,
  success: 65,
  info: 75,
  warn: 75,
  danger: 65,
};

function optionalToken(name: string): ThemeToken {
  const full = `--fx-${name}`;
  if (name === 'button-radius') {
    return {
      name: full,
      kind: 'length',
      perMode: false,
      optional: true,
      derived: 'var(--fx-radius)',
    };
  }
  const severity = name.replace(/-(text|shade)$/, '');
  const derived = name.endsWith('-text')
    ? `color-mix(in oklab, var(--fx-${severity}) ${TEXT_MIX[severity]}%, var(--fx-text-mix))`
    : 'var(--fx-fg)';
  const contrastOn = name.endsWith('-text') ? '--fx-bg' : undefined;
  return { name: full, kind: 'color', perMode: true, optional: true, derived, contrastOn };
}

/** Empty unless a preset or the user pins them. */
export const OPTIONAL_TOKEN_GROUP: ThemeTokenGroup = {
  title: 'Optional overrides',
  tokens: OPTIONAL_NAMES.map(optionalToken),
};
