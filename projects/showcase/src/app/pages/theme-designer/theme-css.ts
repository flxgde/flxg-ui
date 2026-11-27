/** Overrides of one mode: token name -> raw CSS value. */
export type ThemeOverrides = Record<string, string>;
export type ThemeMode = 'light' | 'dark';
/** Where an override lives: one mode, or `shared` for mode-independent tokens (radius, motion, …). */
export type ThemeScope = ThemeMode | 'shared';

/**
 * Selector of the mode-independent tokens: every theme scope, so the values win in light and dark alike. They never
 * clash with the mode blocks (disjoint tokens); against the library presets the unlayered rule wins, the live style
 * additionally uses `!important`.
 */
export const SHARED_SELECTOR =
  ":root,\n.light,\n.dark,\n[data-theme='light'],\n[data-theme='dark']";

/**
 * The selectors of the two token blocks. Unlike `theme.css` (where the layered `.dark` block simply comes later),
 * the light block excludes a dark `:root`: our rules are unlayered and would otherwise beat the `.dark` block.
 */
export const THEME_SELECTORS: Record<ThemeMode, string> = {
  light: ":root:not(.dark, [data-theme='dark']),\n.light,\n[data-theme='light']",
  dark: ".dark,\n[data-theme='dark']",
};

const block = (selector: string, overrides: ThemeOverrides, important: boolean): string => {
  const entries = Object.entries(overrides);
  if (!entries.length) return '';
  const end = important ? ' !important;' : ';';
  return `${selector} {\n${entries.map(([name, value]) => `  ${name}: ${value}${end}`).join('\n')}\n}`;
};

/**
 * CSS for the given overrides. `important` is for the live style element only (it has to win against the
 * accent preset style of the showcase sidebar); the export never contains it.
 */
export function themeCss(
  light: ThemeOverrides,
  dark: ThemeOverrides,
  shared: ThemeOverrides = {},
  important = false,
): string {
  // theme.css zeroes the durations for reduced motion inside a layer; the unlayered override would beat that.
  const durations = Object.keys(shared).filter((name) => name.startsWith('--fx-duration'));
  const reduced = durations.length
    ? `@media (prefers-reduced-motion: reduce) {\n${block(SHARED_SELECTOR, Object.fromEntries(durations.map((n) => [n, '0ms'])), important).replace(/^/gm, '  ')}\n}`
    : '';
  return [
    block(SHARED_SELECTOR, shared, important),
    reduced,
    block(THEME_SELECTORS.light, light, important),
    block(THEME_SELECTORS.dark, dark, important),
  ]
    .filter(Boolean)
    .join('\n\n');
}
