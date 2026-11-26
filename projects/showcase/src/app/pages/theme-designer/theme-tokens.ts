/** What a token holds; decides the editor (color tokens get a color picker). */
export type ThemeTokenKind = 'color' | 'length' | 'shadow' | 'other';

/** One `--fx-*` token of `theme.css`. */
export interface ThemeToken {
  name: string;
  kind: ThemeTokenKind;
}

export interface ThemeTokenGroup {
  /** The comment heading in theme.css. */
  title: string;
  tokens: ThemeToken[];
}

const colors = (...names: string[]): ThemeToken[] =>
  names.map((name) => ({ name: `--fx-${name}`, kind: 'color' }));
const token = (name: string, kind: ThemeTokenKind): ThemeToken => ({ name: `--fx-${name}`, kind });

/**
 * Every token of `theme.css` (`:root` and `.dark` blocks). Default values are not copied, the designer reads them
 * from the stylesheet. `scripts/check-theme-tokens.mjs` fails the build when this list and theme.css differ.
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
];
