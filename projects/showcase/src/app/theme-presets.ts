import { THEME_SELECTORS, ThemeMode } from './pages/theme-designer/theme-css';

/**
 * Tokens of one accent in one mode. An accent must work over every theme preset, so it sets everything a preset may
 * pin: the contrast text, the hover/active shade and the text color (`text` omitted = derived mix of the
 * primary with `--fx-text-mix`, pinned only over a preset that pins its own `--fx-primary-text`).
 */
export interface AccentTokens {
  primary: string;
  contrast: string;
  shade: string;
  text?: string;
  /** Pins `--fx-ring-color` (only where the primary itself is too light for a 3:1 focus ring). */
  ring?: string;
}

/** Showcase accent color: one set per mode, because a single `--fx-primary` cannot reach AA contrast in both. */
export interface PrimaryPreset {
  label: string;
  light: AccentTokens;
  dark: AccentTokens;
}

/**
 * Every accent that is not the active preset's own (`presetAccent`) is written as an override. Blue is the default
 * theme's primary (its values here are tuned for Relief's gradient: light L .47 instead of .55), Amber the one of the
 * Relief preset.
 * scripts/check-contrast.mjs parses this list and checks every accent over every theme preset, light and dark.
 */
export const PRIMARY_PRESETS: PrimaryPreset[] = [
  {
    label: 'Blue',
    light: {
      primary: 'oklch(0.47 0.2 262)',
      contrast: 'oklch(1 0 0)',
      shade: 'oklch(0 0 0)',
    },
    dark: {
      primary: 'oklch(0.68 0.17 262)',
      contrast: 'oklch(0.18 0.03 262)',
      shade: 'oklch(1 0 0)',
      ring: 'color-mix(in oklab, var(--fx-primary-text) 100%, transparent)',
    },
  },
  {
    label: 'Green',
    light: {
      primary: 'oklch(0.44 0.12 155)',
      contrast: 'oklch(1 0 0)',
      shade: 'oklch(0 0 0)',
    },
    dark: {
      primary: 'oklch(0.8 0.15 155)',
      contrast: 'oklch(0.18 0.04 155)',
      shade: 'oklch(1 0 0)',
    },
  },
  {
    label: 'Violet',
    light: {
      primary: 'oklch(0.48 0.2 300)',
      contrast: 'oklch(1 0 0)',
      shade: 'oklch(0 0 0)',
    },
    dark: {
      primary: 'oklch(0.8 0.14 300)',
      contrast: 'oklch(0.18 0.04 300)',
      shade: 'oklch(1 0 0)',
    },
  },
  {
    label: 'Orange',
    light: {
      primary: 'oklch(0.48 0.14 45)',
      contrast: 'oklch(1 0 0)',
      shade: 'oklch(0 0 0)',
    },
    dark: {
      primary: 'oklch(0.8 0.15 50)',
      contrast: 'oklch(0.2 0.05 50)',
      shade: 'oklch(1 0 0)',
    },
  },
  {
    label: 'Red',
    light: {
      primary: 'oklch(0.5 0.19 25)',
      contrast: 'oklch(1 0 0)',
      shade: 'oklch(0 0 0)',
    },
    dark: {
      primary: 'oklch(0.8 0.14 25)',
      contrast: 'oklch(0.18 0.05 25)',
      shade: 'oklch(1 0 0)',
    },
  },
  {
    label: 'Amber',
    light: {
      primary: 'oklch(0.78 0.15 80)',
      contrast: 'oklch(0.15 0.03 60)',
      shade: 'oklch(1 0 0)',
      text: 'oklch(0.45 0.1 65)',
      ring: 'color-mix(in oklab, var(--fx-primary-text) 75%, transparent)',
    },
    dark: {
      primary: 'oklch(0.8 0.15 80)',
      contrast: 'oklch(0.2 0.03 60)',
      shade: 'oklch(1 0 0)',
      text: 'oklch(0.85 0.13 80)',
    },
  },
];

/** Own primary of each theme preset (light, dark). Mirrors the preset CSS files; check-contrast guards the drift. */
export const PRESET_PRIMARY: Record<string, [string, string]> = {
  Default: ['oklch(0.55 0.2 262)', 'oklch(0.68 0.17 262)'],
  Relief: ['oklch(0.78 0.15 80)', 'oklch(0.8 0.15 80)'],
  Soft: ['oklch(0.55 0.17 262)', 'oklch(0.72 0.14 262)'],
  Sharp: ['oklch(0.45 0.2 262)', 'oklch(0.78 0.14 262)'],
};

/** Accent that matches what a theme preset looks like on its own: Amber for Relief, Blue (also Soft/Sharp) else. */
export function presetAccent(preset: ThemePreset): string {
  return preset === 'Relief' ? 'Amber' : PRIMARY_PRESETS[0].label;
}

/** Presets whose CSS pins `--fx-primary-text` for their own primary; another accent must replace it. */
const PINNING_PRIMARY_TEXT: readonly ThemePreset[] = ['Relief'];
const DERIVED_TEXT = 'color-mix(in oklab, var(--fx-primary) 65%, var(--fx-text-mix))';

/**
 * Token overrides of an accent in one mode (stylesheet, theme designer handover). Without its own `text` the
 * derived text color is pinned only when `preset` pins its own `--fx-primary-text`, else nothing.
 */
export function accentTokens(a: PrimaryPreset, mode: ThemeMode, preset?: ThemePreset) {
  const t = a[mode];
  const text = t.text ?? (preset && PINNING_PRIMARY_TEXT.includes(preset) ? DERIVED_TEXT : '');
  return {
    '--fx-primary': t.primary,
    '--fx-primary-contrast': t.contrast,
    '--fx-primary-shade': t.shade,
    ...(text ? { '--fx-primary-text': text } : {}),
    ...(t.ring ? { '--fx-ring-color': t.ring } : {}),
  };
}

/**
 * CSS applying an accent in both modes, including nested `.light` / `.dark` / `[data-theme]` scopes (theme designer
 * previews, theming sample). The preset's own accent writes nothing: the preset's own primary applies.
 */
export function primaryPresetCss(label: string, theme: ThemePreset): string {
  const preset = PRIMARY_PRESETS.find((p) => p.label === label);
  if (!preset || label === presetAccent(theme)) return '';
  const block = (mode: ThemeMode) =>
    `${THEME_SELECTORS[mode]}{${Object.entries(accentTokens(preset, mode, theme))
      .map(([name, value]) => `${name}:${value}`)
      .join(';')}}`;
  return block('light') + block('dark');
}

/**
 * Library theme presets (`data-fx-theme` on `<html>`). The CSS of each preset ships with `@flxgde/ui` and is imported
 * in `styles.css`; selecting one whose CSS is not imported (yet) changes nothing. The first entry is the default.
 */
export const THEME_PRESETS = ['Default', 'Relief', 'Soft', 'Sharp'] as const;
export type ThemePreset = (typeof THEME_PRESETS)[number];

/** Attribute value of a preset, or `null` for the default (no attribute, nothing is overridden). */
export function themePresetAttribute(preset: ThemePreset): string | null {
  return preset === THEME_PRESETS[0] ? null : preset.toLowerCase();
}

/** The three radius tokens derived from the single radius slider value (px). */
export function radiusTokens(radius: number): Record<string, string> {
  return {
    '--fx-radius': `${radius}px`,
    '--fx-radius-sm': `${Math.round(radius * 0.66)}px`,
    '--fx-radius-lg': `${radius * 2}px`,
  };
}

/** Header comment of the designer export: the base preset, the imports it needs and how to activate it. */
export function presetExportHeader(preset: ThemePreset): string {
  const attribute = themePresetAttribute(preset);
  if (!attribute) return '';
  return [
    `/* Based on the "${preset}" preset. Needed in your stylesheet:`,
    ` *   @import '@flxgde/ui/theme.css';`,
    ` *   @import '@flxgde/ui/themes/${attribute}.css';`,
    ` * and data-fx-theme="${attribute}" on <html> (or on any container). */`,
  ].join('\n');
}
