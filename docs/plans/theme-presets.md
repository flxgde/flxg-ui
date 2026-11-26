# Theme presets (Relief, Soft, Sharp): implementation plan

Status: done (2026-11-26, steps 1-6; visual sweep of all pages per preset by showcase-reviewer). Written for `milestone-implementer` (one step per run, one commit per step). Read
`CLAUDE.md`, `docs/CONVENTIONS.md`, `docs/TESTING.md`, the "Theming" and "Motion" sections of `docs/ARCHITECTURE.md`
and `docs/plans/theme-contrast.md` (the contrast rules and `scripts/check-contrast.mjs` apply to every preset).

## Goal (owner request 2026-11-26)

Optional **theme presets** on top of the default theme. The default stays exactly as it is. First preset: **Relief**
– tactile, layered surfaces:

- buttons look **raised** (light-to-dark vertical gradient over the button color, a light inner top edge, a small
  drop shadow) and **sink in** when pressed (inset shadow, no gradient);
- surfaces are separated by **grey levels and edges**: page background slightly darker than cards/panels, cards and
  panels have a light top/inner edge and a darker outer border, so they sit one level higher; inputs, selects and
  checkboxes look **recessed** (inset shadow, slightly darker field background); table headers and toolbars are a
  level below the content;
- small radius (≈ 2 px), crisp 1 px borders, strong **active tab** (filled dark tab with light text instead of an
  underline);
- **typography:** headings, active tabs, table column headers and button labels in bold uppercase with a little
  letter spacing (the font itself is the app's choice – no font ships with the package; the preset exposes a
  `--fx-heading-font` hook for a condensed font);
- an amber primary with dark text fits the look (owner's reference); all other severities keep their hues but get
  the raised treatment.

Two more presets validate that the mechanism is generic: **Soft** (large radius, no borders on surfaces, soft large
shadows, pill buttons, slightly larger spacing) and **Sharp** (radius 0, flat, no shadows, 1 px borders everywhere,
high-contrast outlines). Light and dark for all three.

Showcase: theme controls move out of the sidebar into a **sticky top bar** with a "Theme" menu (preset, dark mode,
accent preset, radius); the **theme designer** gets a preset selector and starts from the chosen preset.

## Decisions (owner, 2026-11-26)

- Name **Relief**; further presets **Soft** and **Sharp** (names from the planning proposal – owner may rename).
- Delivery: one CSS file per preset in the package, **`@import '@flxg/ui/themes/relief.css'`**, activated with
  **`data-fx-theme="relief"`** on `<html>` or any container (scoped like dark mode). Without the attribute nothing
  changes. Light + dark in the same file (`.dark` / `[data-theme='dark']` combine with the attribute, both on the same
  element and on an ancestor).
- Typography is part of Relief (hooks only, no font file).
- Showcase: sticky top bar with a Theme menu replaces the sidebar theme block (desktop and phone); presets are
  selectable in the theme designer.

## Design (binding for the implementer)

- **Cascade:** `theme.css` declares the layer order `@layer fx-base, fx-theme;`. Preset files put everything in
  `@layer fx-theme`, so a preset overrides the defaults, and an app's unlayered overrides still win over the preset.
  Selectors: `[data-fx-theme='relief']` (light) and
  `:is([data-fx-theme='relief'].dark, [data-fx-theme='relief'][data-theme='dark'], .dark [data-fx-theme='relief'],
[data-theme='dark'] [data-fx-theme='relief'], [data-fx-theme='relief'] .dark, [data-fx-theme='relief'] [data-theme='dark'])`
  (dark) – check that a `.light` island inside works the same way the default theme handles it, and that derived
  tokens (`--fx-ring-color`, `--fx-control-*`, `--fx-text-mix`) are redeclared on the preset scopes like in theme.css.
- **New surface tokens (step 1) – defaults reproduce today's look exactly** (no visual change, verify with computed
  styles before/after on a few pages):
  - Raised elements (solid/secondary buttons, select-button items, paginator buttons, toggle knob if it fits):
    `--fx-raised-bg-image` (default `none`; Relief e.g. `linear-gradient(rgb(255 255 255 / .28), rgb(0 0 0 / .08))`
    as an **overlay** on top of the existing background color, so it works for every severity and hover/active shade),
    `--fx-raised-shadow` (default `none`), `--fx-pressed-shadow` (default `none`, used on `:active` and
    `aria-pressed`).
  - Recessed controls (input, textarea, select/multiselect/datepicker trigger, checkbox, radio):
    `--fx-inset-shadow` (default `none`), `--fx-control-bg` already exists.
  - Surfaces (card, panel, dialog, drawer, popover/menu/overlay panels, table container, message boxed variants):
    `--fx-surface-shadow` (default = today's value per component, e.g. `--fx-shadow` for cards), `--fx-surface-edge`
    (default `transparent`; Relief: a light inner top edge via `inset 0 1px 0 …` combined into the shadow – or simply
    let `--fx-surface-shadow` carry both), `--fx-page-bg` for the area behind surfaces if a component needs it.
  - Level below content (table header row, panel header, toolbar, tab list): `--fx-sunken-bg` (default = today's
    value, e.g. `--fx-bg-muted`).
  - Tabs: `--fx-tab-active-bg` (default `transparent`), `--fx-tab-active-fg` (default primary text color),
    `--fx-tab-indicator` (default today's underline; Relief `transparent`).
  - Typography: `--fx-heading-font` (default `inherit`), `--fx-heading-transform` (default `none`),
    `--fx-heading-weight` (default today's), `--fx-heading-tracking` (default `normal`), applied to component headings
    (card/panel/dialog/drawer titles), active/inactive tab labels, table column headers; and `--fx-button-transform` /
    `--fx-button-tracking` / `--fx-button-weight` for button labels.
  - Use the existing component-knob pattern `var(--fx-<component>-<prop>, var(--fx-<global>))` where a per-component
    override is useful; keep the number of new global tokens small – if one token can cover two of the above, merge.
  - All new tokens go into the theme designer token list (`theme-tokens.ts`, the build's token check demands it) and
    the theming page token reference.
- **Contrast:** `check-contrast.mjs` runs for the default theme **and every preset** (light and dark), including the
  gradient overlay on raised buttons (check the text against the lightest and darkest stop of the overlaid color).
- **Package:** preset files live in `projects/ui/styles/themes/*.css` and are shipped like `theme.css` (check
  `ng-package.json` assets and `package.json` `exports`; mirror how `theme.css` is exported). Agent docs/best
  practices get a "Theme presets" section.
- **No new runtime dependencies**, no JS in the library for presets (CSS only).

## Steps (one commit each; lint incl. prettier, test, build green; browser check where visual)

1. **Surface/typography hooks in the components** with defaults that change nothing; layer order in theme.css; token
   list + theming page reference; ARCHITECTURE "Theme presets" section (mechanism). Verify "no visual change" with
   computed-style samples (button, input, card, panel, tabs, table header) before/after.
2. **Preset mechanism + Relief light/dark** (`themes/relief.css`, package export, contrast check per preset).
3. **Soft and Sharp** presets.
4. **Showcase top bar + Theme menu:** sticky top bar on all widths (phone: existing top bar extended), Theme menu
   built with our own components (`fx-menu`/`fx-popover`, select-button, toggle) containing preset, dark mode, accent
   preset, radius; remove the sidebar theme block; `ThemeService` gets `preset` (localStorage `sc-theme`) and sets
   `data-fx-theme` on `<html>`.
5. **Theme designer:** preset selector at the top; the designer's light/dark previews use the selected preset
   (scope attribute on the preview containers), token placeholders show the preset values where known, export notes
   the base preset (`/* based on: relief */` + the needed `@import`). The showcase radius slider has no way back to
   "Radius: preset" (`radius = null`) yet: add a reset control in the Theme menu / designer.
   **Owner request 2026-11-26:** the top-bar Theme menu gets an action "Customize in Theme designer" that takes the
   current selection over into the designer: the designer's preset selector is set to the chosen preset, and the
   accent preset (light + dark `--fx-primary` values) and the radius (`--fx-radius`, `-sm`, `-lg`) become designer
   overrides (so they show up as edited rows and in the export); dark mode only decides which designer tab (Light /
   Dark) is opened. Then navigate to `/theme-designer`. If the designer already has overrides, ask before replacing
   them (our own `FxConfirm`). Afterwards the accent/radius controls in the menu are reset to Default so the designer
   overrides are the single source (say so in the menu, e.g. a short hint under the action).
6. **Docs + wrap-up:** theming page section "Theme presets" (how to import/activate, scoped example, overriding a
   preset token), MIGRATION note (none needed unless PrimeNG themes map), agent docs, browser check of all pages in
   each preset (light/dark) by `showcase-reviewer`; ROADMAP ticks by the main session.

## Tests

No visual unit tests. One behaviour test for the showcase `ThemeService` preset attribute is optional. The contrast
script is the regression guard for colors.

## Open questions (fill in while implementing)

### Step 1 result (2026-11-26)

Final hook tokens (14 new, all in the theme designer list). Declared on `:root` in `theme.css`: `--fx-raised-bg-image`,
`--fx-raised-shadow`, `--fx-pressed-bg-image`, `--fx-pressed-shadow`, `--fx-inset-shadow` (all `none`),
`--fx-tab-active-bg` (transparent), `--fx-heading-weight` (600), `--fx-label-weight` (500). **Not declared** (marked
`hook` in the theme.css comment, components fall back per element): `--fx-sunken-bg` (`--fx-bg-muted`),
`--fx-tab-indicator` (`--fx-primary`), `--fx-tab-active-fg` (primary text mix), `--fx-heading-font`,
`--fx-text-transform`, `--fx-text-tracking` (inherit). Notes for step 2:

- No `--fx-surface-shadow` / `--fx-surface-edge`: surfaces already use `--fx-shadow` / `--fx-shadow-lg` only, so
  Relief redefines those (inset top edge as an extra layer). `--fx-page-bg` became a proper hook in step 2 (a
  preset cannot paint properties; the app applies `background: var(--fx-page-bg, var(--fx-bg))`).
- Headings and labels share transform/tracking (`--fx-text-*`); weights are separate (headings 600, buttons and tabs
  500). Button labels use `fx-label`; select-button items only get transform/tracking (weight stays 400).
- Preset scoping: the literal hooks live on `:root`, so a preset must also work when set on an inner element, and
  `.light` / `.dark` islands inside the preset scope must not reset them (they do not declare hooks). The preset's own
  derived values (ring color, control bg, shadows that mix colors) must be redeclared on every preset scope + dark
  selector, like theme.css does for `--fx-control-*`.
- `--fx-pressed-bg-image` exists because "pressed = no gradient" needs its own value. `--fx-inset-shadow` is replaced
  by the focus ring (so `none` stays safe). Select-button: the pressed shadow is `aria-pressed:not-focus-visible`
  so the focus ring always wins.
- `--fx-sunken-bg` is applied to table header and panel header only; the tablist has no background today.
- Hooks are not applied yet to: message boxed variant, toggle knob, table container.
- Chrome blocks port 4045 (`ERR_UNSAFE_PORT`); use another port for browser checks.

### Result of step 2 (2026-11-26)

`projects/ui/styles/themes/relief.css` (light + dark, `@layer fx-base, fx-theme;` repeated at the top), export
`@flxg/ui/themes/relief.css`, `check-contrast.mjs` parses every preset. Values:

- Light: primary `oklch(.78 .15 80)` (bright amber) with `oklch(.15 .03 60)` text, `--fx-primary-text` `oklch(.45 .1 65)`,
  white shade; page `.84`, surface `.955`, muted `.91`, emphasis `.85`, sunken `.89`; radius 2px; raised gradient
  white/.2 to black/.08; warn is a deep orange `oklch(.47 .15 45)` with white text and black shade (so it differs from
  the amber and passes 3:1 as a graphic); secondary/success/info `.43`, danger `.5`.
- Dark: primary `oklch(.8 .15 80)`, page `.18`, surface `.28`, muted `.24`, sunken `.22`, border `.15`.
- **Exception (owner):** primary as a _graphic_ in Relief light is below 3:1 (1.78 on surface, 1.24 on page, 1.46 on
  sunken). Marker `/* contrast-exception: primary graphic light */` in relief.css; the script prints it on every run.
  Text, solid, hover, active and the raised stops stay >= 4.5:1. Primary outlines/icons keep the bright amber (using
  `--fx-primary-text` there would need component changes).
- **Limitation:** a `.light` island between a dark ancestor and the preset element resolves dark (documented in
  relief.css and ARCHITECTURE). Put `.light` / `.dark` on the preset element or inside it.
- The showcase radius override applies only after the slider is moved (`null` = preset radius).

### Result of step 5 (2026-11-26)

- The theme designer has its own base preset (`ScThemeOverrides.preset`, persisted with the overrides). It scopes the
  previews and the token placeholders (probe) and heads the export; the rest of the showcase follows the Theme menu
  preset.
- **Limitation:** "Default" as designer base preset under a non-Default menu preset still previews the menu preset,
  because a preset on `<html>` cannot be switched off inside the page (a layered reset cannot win and many tokens are
  not declared in `theme.css`). The designer shows a hint in that case.
- "Customize in Theme designer" asks for confirmation when overrides exist or the designer base preset differs from
  the menu preset; it replaces all designer overrides.

### Result of step 3 (2026-11-26)

`themes/soft.css` and `themes/sharp.css` (same structure as relief.css), package exports and showcase `styles.css`
imports added; `check-contrast.mjs` picked them up unchanged. **No contrast exceptions** for either preset (light and
dark). Values:

- Soft light: radius 14/10/24 px, `--fx-button-radius: 999px` (pill), `--fx-border: transparent` (no surface or divider
  borders; inputs keep `--fx-control-border` = border-strong so fields stay visible), page `.96`, surface white, muted
  `.975`, three-layer soft shadows, buttons get a small drop shadow (`--fx-raised-shadow`) and sink on press, recessed
  controls a faint inset, active tab = tinted pill (`.94 .035 262` / text `.38 .15 262`, no underline). No gradient.
  Calm palette: primary `.55 .17 262`, others `.5` (warn `.55 .14 60` with white text and black shade). Dark: surface
  `.22`, page `.16`, border transparent.
- Sharp light: radius 0, `--fx-shadow*: none`, no gradients, `--fx-border` `.45` grey and border-strong near-black,
  text `.15`, `--fx-ring-width: 4px` with a solid primary ring, bold labels/headings (700), underline tab kept.
  Severities deep (`.42`-`.5`, warn pinned `-text`). Dark: surface `.15`, page `.1`, border `.6`, strong `.9`;
  dark block must redeclare `--fx-warn-text` (the light pin would be inherited otherwise).
- Soft has no extra spacing; "roomier" comes from the radius only (no new hooks).
- Limitation unchanged (see relief.css). Soft's transparent borders also remove dividers in tables and tab lists.

### Step 3 fixes (2026-11-26)

- Sharp dark block redeclares `--fx-shadow*: none` (a `.dark` island inside Sharp got the default dark shadows). The
  dark-coverage script reports no other uncovered token (`--fx-text-mix` is set by the `.dark` scope itself).
- Soft keeps a very light `--fx-border` (dividers, table rows, tab list, separators) and gets the hook
  `--fx-surface-border` (default `--fx-border`, Tailwind `border-fx-surface-border`) for card, panel, overlay panels
  (menu, popover, select, datepicker panel), drawer and toast; Soft sets it transparent. Tabs have no radius, so the
  active tab is a tinted rectangle, not a pill (comments fixed).
- WCAG 1.4.11 in `check-contrast.mjs` for every theme and mode: control border >= 3 on control-bg, bg, page-bg,
  sunken-bg; focus ring (alpha composited) >= 3 on bg and page-bg; accent presets are checked for the ring too.
  Values: default `--fx-border-strong` .8 -> .64 light, .4 -> .54 dark; ring primary 45 % -> 80 %. Relief border-strong
  .56 -> .52 light, .52 -> .58 dark, ring from `--fx-primary-text` 75 % (light) / primary 60 % (dark). Soft
  border-strong .72 -> .62 light, .5 -> .56 dark, ring 80 %.

### Result of step 6 (2026-11-26)

- Theming page: sections "Theme presets" (import, global and scoped `data-fx-theme`, dark mode), "Overriding a preset
  token" (links the designer hand-over) and "Preset notes" (`--fx-page-bg`, `.light` / `.dark` island limitation,
  Relief primary graphic exception, no switching off a preset on `<html>`); the hook list was already complete
  (incl. `--fx-checked-shadow`, `--fx-surface-border`, `--fx-page-bg`). Getting-started and library README show the
  optional preset import line; agent best-practices got a "Theme presets" section; MIGRATION notes that PrimeNG
  themes (Aura, Lara, Nora) do not map 1:1. ARCHITECTURE reviewed (selectors, layers, exceptions, contrast rules).

### Owner feedback after step 6 (2026-11-26)

1. **Relief shadows finer.** Raised buttons: drop shadow `0 1px 1px` at alpha .14 (light) / .3 (dark) instead of
   `0 1px 2px` .25 / .45; inset edge and hairline highlight unchanged (owner likes them). Cards: `--fx-shadow`
   `0 1px 2px` .18 / .45, `--fx-shadow-lg` `0 8px 16px -6px` .28 / .55 plus `0 1px 3px` .14 / .3.
2. **Relief secondary = light grey raised button** (like the select-button items): light `oklch(.9 .005 80)` with dark
   text `oklch(.24 .01 80)`, pinned `--fx-secondary-text` `oklch(.38 .01 80)`; dark `oklch(.4 .006 80)` with white text,
   `--fx-secondary-shade` black (hover darkens, otherwise white text fails on the lightened hover), text
   `oklch(.8 .008 80)`. As a graphic (outlined border) it is 1.0-2.2:1 on the surfaces, so two new documented
   exceptions `secondary graphic light` / `secondary graphic dark` use the existing marker mechanism (outlined
   secondary using the text color for its border would need a component change: not done). Solid text passes 4.5:1
   including raised stops and hover/active.
3. **Accents are preset-aware.** Every accent defines `primary`, `contrast`, `shade` and optionally `text` / `ring` per
   mode (`AccentTokens` in `theme-presets.ts`); `text` omitted writes the derived mix
   (`color-mix(var(--fx-primary) 65%, var(--fx-text-mix))`) so a preset's pinned `--fx-primary-text` is replaced. New
   accent **Amber** = Relief's primary (explicit text; light also pins `--fx-ring-color` to the text color because the
   bright amber ring is 1.8:1 over Default/Soft/Sharp). The Default swatch shows the active preset's own primary
   (`PRESET_PRIMARY`, mirrors the preset files). The designer hand-over takes all accent tokens. Accent values moved to
   keep 4.5:1 under Relief's gradient overlay and 3:1 rings: light L .44-.5, dark L .78-.8. `check-contrast.mjs` checks
   every accent over the default theme and every preset, light and dark; the only exception is Amber as a light graphic
   (marker list `ACCENT_EXCEPTIONS`).
4. **Radius key versioned:** `sc-radius-v2` (old `sc-radius` is removed on load), so nothing chosen in this version
   means the preset radius.

### Owner decisions on the open questions (2026-11-26)

- **Outlined borders use the severity text color** (`--_fx-c-text`) in button, tag and message (`outlined`), so the
  outlined secondary and Amber stay visible without exceptions. Default theme delta (light, computed border color):
  primary `L .55` to `.41`, secondary `.55` to `.41`, success `.53` to `.40`, info `.53` to `.40`, warn `.65` to `.49`,
  danger `.58` to `.44` (the 75 % text mix toward black; in dark it moves toward white by the same rule): borders become
  slightly darker/stronger, not a visible change in kind.
- **Graphic checks** in `check-contrast.mjs` now cover primary and danger only (checked checkbox/radio/toggle, progress
  bar, stepper connector, invalid and focus borders). Outlined borders and status icons use the text color (already
  4.5:1), solid fills carry contrast text, the toast stripe is redundant to the status icon. The Relief secondary
  exceptions are gone. **Remaining exceptions:** `primary graphic light` (Relief amber: 1.78/1.24/1.46:1 on surface/page/
  sunken) and the Amber accent as light graphic over Default/Soft/Sharp (2.03:1 and below) and over Relief.
- **Drift guard:** `check-contrast.mjs` fails when the showcase `PRESET_PRIMARY` copy differs from a theme's own light/dark
  `--fx-primary`.

### Bug fix: designer overrides beat the Theme menu (2026-11-26)

Stored designer overrides (`fx-theme-designer`, applied with `!important`) silently beat the menu's accent and radius.
Now `ThemeService.chooseAccent` / `chooseRadius` (used by the menu) remove the designer's accent tokens (`--fx-primary`,
`-contrast`, `-shade`, `-text`, `--fx-ring-color`) or radius tokens from both modes; choosing a preset leaves them alone.
The menu shows "Theme designer overrides active (N tokens)" with "Reset" (FxConfirm, then `resetAll`) and "Open
designer". Tests in `theme-handover.spec.ts`. Checked on :4200 incl. 390 px (notice fits, no horizontal scroll).

### Accent "Blue" replaces "Default" (2026-11-26)

The first swatch was "the active preset's own primary" and looked identical to Amber under Relief. Now **Blue** is a
real accent and `ThemeService.choosePreset` (menu) selects the preset's own accent (`presetAccent`): Relief -> Amber,
Default/Soft/Sharp -> Blue. **The preset's own accent writes no override** (`primaryPresetCss(label, preset)` returns
''), so Default shows the exact library blue (`oklch(.55 .2 262)`), Soft/Sharp their exact own primaries with "Blue"
selected (no extra accent entries needed). Only a non-own accent writes tokens: Blue over Relief, Amber over the
others. Stored `sc-primary` "Default" (or unknown) resolves to the preset's accent. The Blue override values differ from
the library default because Relief's gradient overlay needs 4.5:1 for the raised stop: light primary `L .47`; dark keeps
`.68` and pins `--fx-ring-color` to the (lighter) derived text color (dark Relief ring was 2.7:1). `check-contrast.mjs`
checks every non-own accent over every preset; `PRESET_PRIMARY` is only the drift guard. The designer hand-over skips
the accent when it is the preset's own one.

### Theme menu "Reset" syncs the designer preset (2026-11-26, owner decision)

The designer keeps its own "Base preset", but the menu's **Reset** now clears all token overrides **and** sets the
designer's base preset to the current menu preset (`ScThemeOverrides.resetAll(preset)`). The notice in the menu also
shows when only the base preset differs ("Theme designer uses the Relief preset"; with overrides: "Theme designer:
Relief preset, 6 overrides"), so the reason for a differing designer preview is visible. The confirm text names the
preset. Test in `theme-handover.spec.ts`.
