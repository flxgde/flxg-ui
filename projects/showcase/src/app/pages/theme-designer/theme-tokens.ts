import { OPTIONAL_TOKEN_GROUP } from './optional-tokens';

/** What a token holds; decides the editor (color tokens get a color picker). */
export type ThemeTokenKind = 'color' | 'length' | 'shadow' | 'other';

/** One `--fx-*` token of `theme.css`. */
export interface ThemeToken {
  name: string;
  kind: ThemeTokenKind;
  /**
   * True for tokens the light and dark mode define separately (colors, shadows, `text-mix`, gradients). The others
   * (lengths, motion, typography hooks) are mode-independent and edited once for both modes.
   */
  perMode: boolean;
  /** Optional tokens (preset-only, not declared in theme.css) are empty unless pinned; see `optional-tokens.ts`. */
  optional?: boolean;
  /** CSS value the consumer falls back to while an optional token is unset (placeholder, picker, contrast). */
  derived?: string;
  /** Token the contrast hint of an optional `-text` token is measured against. */
  contrastOn?: string;
}

export interface ThemeTokenGroup {
  /** The comment heading in theme.css. */
  title: string;
  tokens: ThemeToken[];
}

const isPerMode = (name: string, kind: ThemeTokenKind): boolean =>
  kind === 'color' || kind === 'shadow' || name === 'text-mix' || name.endsWith('-bg-image');
const colors = (...names: string[]): ThemeToken[] =>
  names.map((name) => ({ name: `--fx-${name}`, kind: 'color', perMode: true }));
const token = (name: string, kind: ThemeTokenKind): ThemeToken => ({
  name: `--fx-${name}`,
  kind,
  perMode: isPerMode(name, kind),
});

/**
 * Every token declared in `theme.css` (`:root` and `.dark` blocks), plus the "Optional overrides" group of tokens
 * that theme.css only reads with a fallback or presets set (`optional-tokens.ts`). Default values are not copied, the
 * designer reads them from the stylesheet. `scripts/check-theme-tokens.mjs` fails the build when this list and
 * theme.css (and the presets / library sources) differ.
 */
export const THEME_TOKENS: ThemeTokenGroup[] = [
  {
    title: 'Brand & severities',
    tokens: colors(
      'primary',
      'primary-contrast',
      'secondary',
      'secondary-contrast',
      'success',
      'success-contrast',
      'info',
      'info-contrast',
      'warn',
      'warn-contrast',
      'warn-shade',
      'danger',
      'danger-contrast',
    ),
  },
  {
    title: 'Surfaces & text',
    tokens: [
      token('text-mix', 'other'),
      ...colors(
        'bg',
        'bg-muted',
        'bg-emphasis',
        'overlay-bg',
        'backdrop',
        'fg',
        'fg-muted',
        'fg-subtle',
        'border',
        'border-strong',
      ),
    ],
  },
  {
    title: 'Shape & effects',
    tokens: [
      token('radius', 'length'),
      token('radius-sm', 'length'),
      token('radius-lg', 'length'),
      token('ring-color', 'color'),
      token('ring-width', 'length'),
      token('shadow', 'shadow'),
      token('shadow-lg', 'shadow'),
    ],
  },
  {
    title: 'Motion',
    tokens: [
      token('duration-fast', 'other'),
      token('duration', 'other'),
      token('duration-slow', 'other'),
      token('ease-out', 'other'),
      token('ease-in', 'other'),
      token('ease', 'other'),
      token('transition', 'other'),
    ],
  },
  {
    title: 'Form controls',
    tokens: [
      token('control-height-sm', 'length'),
      token('control-height', 'length'),
      token('control-height-lg', 'length'),
      ...colors('control-bg', 'control-border', 'control-disabled-bg'),
    ],
  },
  {
    title: 'Surface hooks (theme presets)',
    tokens: [
      token('raised-bg-image', 'other'),
      token('raised-shadow', 'shadow'),
      token('pressed-bg-image', 'other'),
      token('pressed-shadow', 'shadow'),
      token('inset-shadow', 'shadow'),
      token('checked-shadow', 'shadow'),
      token('surface-border', 'color'),
      token('sunken-bg', 'color'),
      token('page-bg', 'color'),
      token('tab-active-bg', 'color'),
      token('tab-active-fg', 'color'),
      token('tab-active-ring', 'color'),
      token('tab-indicator', 'color'),
    ],
  },
  {
    title: 'Typography hooks (theme presets)',
    tokens: [
      token('heading-font', 'other'),
      token('heading-weight', 'other'),
      token('label-weight', 'other'),
      token('text-transform', 'other'),
      token('text-tracking', 'other'),
    ],
  },
  OPTIONAL_TOKEN_GROUP,
];

const SHARED_TOKEN_NAMES = new Set(
  THEME_TOKENS.flatMap((group) => group.tokens.filter((t) => !t.perMode).map((t) => t.name)),
);

/** True for a mode-independent token (radius, sizes, motion, typography hooks). */
export const isSharedToken = (name: string): boolean => SHARED_TOKEN_NAMES.has(name);
