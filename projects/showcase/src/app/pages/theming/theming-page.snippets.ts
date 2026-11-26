import { ScCode } from '../../shared';

export const THEMING_COLOR_TOKENS = [
  '--fx-primary',
  '--fx-secondary',
  '--fx-success',
  '--fx-info',
  '--fx-warn',
  '--fx-danger',
  '--fx-bg',
  '--fx-bg-muted',
  '--fx-bg-emphasis',
  '--fx-overlay-bg',
  '--fx-fg',
  '--fx-fg-muted',
  '--fx-fg-subtle',
  '--fx-border',
  '--fx-border-strong',
  '--fx-ring-color',
];

export const THEMING_CODE = {
  scoped: {
    css: `/* global */
:root {
  --fx-primary: oklch(0.6 0.15 155);
}`,
    html: `<!-- subtree -->
<section style="--fx-radius: 0">…</section>

<!-- single instance, component-specific -->
<button fxButton style="--fx-button-radius: 999px">Pill</button>`,
  },
  tokens: {
    css: `:root {
  /* severity as text: derived from --fx-<severity> (75 % mixed with --fx-text-mix); pin it per severity */
  --fx-danger-text: oklch(0.45 0.18 25);

  /* shape */
  --fx-radius: 0.375rem;
  --fx-radius-sm: 0.25rem;
  --fx-radius-lg: 0.75rem;

  /* focus ring */
  --fx-ring-color: color-mix(in oklab, var(--fx-primary) 80%, transparent);
  --fx-ring-width: 3px;

  /* effects */
  --fx-shadow: …;
  --fx-shadow-lg: …;

  /* motion (all durations are 0ms with prefers-reduced-motion) */
  --fx-duration-fast: 100ms;
  --fx-duration: 150ms;
  --fx-duration-slow: 220ms;
  --fx-ease-out: cubic-bezier(0.2, 0, 0, 1);
  --fx-ease-in: cubic-bezier(0.4, 0, 1, 1);
  --fx-ease: cubic-bezier(0.2, 0, 0.2, 1);
  --fx-transition: var(--fx-duration) ease; /* compatibility alias */

  /* form controls */
  --fx-control-height-sm: 2rem;
  --fx-control-height: 2.5rem;
  --fx-control-height-lg: 3rem;
  --fx-control-bg: var(--fx-bg);
  --fx-control-border: var(--fx-border-strong);
}

/* Tailwind utilities: bg-fx-primary, text-fx-fg-muted, border-fx-border, rounded-fx, shadow-fx, fx-focus-ring … */`,
  },
  motion: {
    css: `:root {
  --fx-duration-fast: 100ms; /* hover, color, focus ring */
  --fx-duration: 150ms; /* state changes: check, toggle, tab */
  --fx-duration-slow: 220ms; /* overlay enter / leave, expand / collapse */
}

/* Slower, calmer motion in one area. Prefers-reduced-motion is only handled for the defaults in :root:
   zero the durations yourself when you override them. */
.calm {
  --fx-duration: 250ms;
  --fx-duration-slow: 350ms;
}
@media (prefers-reduced-motion: reduce) {
  .calm {
    --fx-duration: 0ms;
    --fx-duration-slow: 0ms;
  }
}`,
  },
  hooks: {
    css: `/* Surface and typography hooks: the defaults change nothing, theme presets and apps set them. */
:root {
  /* raised: solid buttons, select-button items, current paginator page (image is an overlay over the color) */
  --fx-raised-bg-image: none; /* e.g. linear-gradient(rgb(255 255 255 / 0.28), rgb(0 0 0 / 0.08)) */
  --fx-raised-shadow: none;
  --fx-pressed-bg-image: none; /* while pressed (:active, aria-pressed) */
  --fx-pressed-shadow: none;

  /* recessed: input, textarea, select, checkbox, radio (a box-shadow list; the focus ring replaces it) */
  --fx-inset-shadow: none;
  --fx-checked-shadow: none; /* checked checkbox / radio */

  /* outer border of card, panel, overlays, drawer, toast (default --fx-border; transparent = shadow only) */
  --fx-surface-border: var(--fx-border);

  /* one level below the content: table header, panel header (default --fx-bg-muted) */
  --fx-sunken-bg: var(--fx-bg-muted); /* not declared: components fall back per element */

  /* area behind the surfaces (default --fx-bg); apply it yourself: body { background: var(--fx-page-bg, var(--fx-bg)) } */
  --fx-page-bg: var(--fx-bg);

  /* tabs: filled active tab instead of the underline */
  --fx-tab-active-bg: transparent;
  --fx-tab-active-fg: oklch(0.45 0.15 262); /* default: primary text color */
  --fx-tab-active-ring: var(--fx-ring-color); /* set it for a filled active tab */
  --fx-tab-indicator: var(--fx-primary); /* underline color, transparent hides it */

  /* typography: headings (card, panel, dialog, drawer titles, table header), labels (button, tab) */
  --fx-heading-font: inherit;
  --fx-heading-weight: 600;
  --fx-label-weight: 500;
  --fx-text-transform: uppercase; /* headings and labels; default inherit */
  --fx-text-tracking: 0.04em; /* default inherit */
}

/* Surface shadows (card, dialog, drawer, menu, popover, toast) are --fx-shadow and --fx-shadow-lg. */`,
  },
  dark: {
    ts: `document.documentElement.classList.toggle('dark', isDark);`,
    css: `/* custom dark values */
.dark {
  --fx-primary: oklch(0.75 0.15 155);
}`,
  },
} satisfies Record<string, ScCode>;
