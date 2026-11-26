import { THEME_SELECTORS } from './pages/theme-designer/theme-css';

/** Showcase accent color: one value per mode, because a single `--fx-primary` cannot reach AA contrast in both. */
export interface PrimaryPreset {
  label: string;
  light: string;
  dark: string;
}

/** The first preset is the library default (no override is written). */
export const PRIMARY_PRESETS: PrimaryPreset[] = [
  { label: 'Default', light: 'oklch(0.55 0.2 262)', dark: 'oklch(0.68 0.17 262)' },
  { label: 'Green', light: 'oklch(0.53 0.15 155)', dark: 'oklch(0.72 0.15 155)' },
  { label: 'Violet', light: 'oklch(0.55 0.22 300)', dark: 'oklch(0.7 0.17 300)' },
  { label: 'Orange', light: 'oklch(0.55 0.17 45)', dark: 'oklch(0.72 0.16 50)' },
  { label: 'Red', light: 'oklch(0.55 0.21 25)', dark: 'oklch(0.68 0.19 25)' },
];

/**
 * CSS applying a preset in both modes, including nested `.light` / `.dark` / `[data-theme]` scopes (theme designer
 * previews, theming sample); the default preset needs none.
 */
export function primaryPresetCss(label: string): string {
  const preset = PRIMARY_PRESETS.find((p) => p.label === label);
  if (!preset || preset === PRIMARY_PRESETS[0]) return '';
  return `${THEME_SELECTORS.light}{--fx-primary:${preset.light}}${THEME_SELECTORS.dark}{--fx-primary:${preset.dark}}`;
}

/**
 * Library theme presets (`data-fx-theme` on `<html>`). The CSS of each preset ships with `@flxg/ui` and is imported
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
    ` *   @import '@flxg/ui/theme.css';`,
    ` *   @import '@flxg/ui/themes/${attribute}.css';`,
    ` * and data-fx-theme="${attribute}" on <html> (or on any container). */`,
  ].join('\n');
}
