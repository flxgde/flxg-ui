import { ScCode } from '../../shared';

export const THEMING_PRESETS_CODE = {
  activate: {
    css: `@import 'tailwindcss';
@import '@flxgde/ui/theme.css'; /* after tailwindcss, so the fx-base / fx-theme layers sit above Tailwind's */
@import '@flxgde/ui/themes/relief.css'; /* and/or soft.css, sharp.css */
@source '../node_modules/@flxgde/ui';

body {
  background: var(--fx-page-bg, var(--fx-bg)); /* the preset's page level */
}`,
    html: `<!-- global: on <html> or <body> -->
<html data-fx-theme="relief" class="dark">

<!-- scoped: only this subtree -->
<section data-fx-theme="sharp">…</section>`,
  },
  override: {
    css: `/* Unlayered CSS wins over the preset (it sits in @layer fx-theme) */
[data-fx-theme='relief'] {
  --fx-primary: oklch(0.6 0.15 155);
  --fx-primary-contrast: oklch(1 0 0);
  --fx-radius: 4px;
}

/* a different value in dark mode */
.dark[data-fx-theme='relief'],
.dark [data-fx-theme='relief'] {
  --fx-primary: oklch(0.75 0.15 155);
}`,
  },
} satisfies Record<string, ScCode>;
