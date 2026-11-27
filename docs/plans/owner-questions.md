# Questions for the owner (collected while working autonomously)

Started 2026-11-26. The owner gave a free hand: for every decision the simplest recommended option was taken and
implemented; this file lists them so the owner can review and decide whether something has to be rebuilt.
Format per entry: **context** – decision taken (default) – alternative(s) – where.

## Showcase examples (docs/plans/showcase-examples.md)

- **Root import in examples** – the datepicker examples use `injectFxConfig` from `@flxg/ui` (root entry, no
  secondary entry exports it). Taken: CONVENTIONS allows `@flxg/ui` (root) besides `@flxg/ui/*`. Alternative: write
  those examples without `injectFxConfig`. Where: CONVENTIONS → Showcase.
- **Duplicated helper logic** – 11 datepicker examples each contain the same `show()` formatter (~15 lines), because
  examples are self-contained. Taken: keep (consistent with "self-contained"). Alternative: a simpler inline display
  (e.g. `value()?.toLocaleDateString()`), less code per file but different output than before.
- **Table step 5** – the old code-only "State storage" snippet and the new live demo were merged into one live
  "State storage" demo (description combined). The custom filter demo uses `fx-select` with match mode `equals`
  (simplest); a multiselect with `in` would show multi-value filtering. Example data is per example and small
  (6 members / 3 users / generated rows); the virtual scroll example got team/country columns.
- **Dialog demos no longer share state** (step 4) – before, several dialog demos on the page shared one `user`
  and one "Answer:" output. Taken: every example keeps its own state (self-contained), so the confirm and the
  destructive confirm demo each show their own answer and the inline dialog shows a fixed name. Alternative: one
  combined example for the related dialog demos (shared state, but one larger file).

## Agent docs (markdown files)

Plan `docs/plans/agent-docs.md` – the defaults are listed there under "Decisions (taken as defaults)": package
layout like Angular's `bestPractices` key plus a `flxg.docs` folder, hand-written best-practices.md, component docs
**generated at build time into dist only** (not committed), guides for getting-started/theming/forms, MCP server
stays a TODO. Alternative worth deciding: commit the generated docs to the repo (reviewable in PRs, but can drift).

Decisions taken while implementing (steps 1 and 2): the generated guides live in `resources/guides/` (sibling of
`resources/components/`, so `flxg.docs.path` points to the components only); best-practices.md refers to both folders.
best-practices.md leaves out the plan's "a11y: do not add roles" as an absolute rule and states only what the code and
MIGRATION.md show (components set their own roles; where `aria-label` is needed).

Step 2 decisions: examples first, then all API tables (page order inside each group); live-only demos without source
(the theming color swatches) are skipped and replaced by a generated "Token reference" (the light and dark blocks of
`theme.css`, only in the theming guide); the showcase search hint in the getting-started intro is cut; `<code>`
becomes backticks. Code constants of snippet files are evaluated with the `typescript` devDependency
(`transpileModule` + `import()`), not parsed by regex. `search-index-parse.mjs` now also returns `type` / `default`
of API rows and holds the migration parsing; `scripts/showcase-sources.mjs` is the shared loader of both scripts.
Known gap (shared with the search index): migration rows are matched to a page by the first `fx-` token, so the
`fx-calendar` row (no page of its own) and the field wrappers (`fx-icon-field`, `fx-input-group`, `fx-float-label`) do
not show up in "Migrating from PrimeNG" of the datepicker / field page. Alternative: an explicit mapping table.

Review fixes (agent docs): decisions taken.

- **Symbols per page** – `symbols` of the showcase pages now list every symbol of the page's own entry points that its
  examples import (dialog, drawer, table completed); the generator fails when an example imports such a symbol that is
  missing. Symbols of other entry points (e.g. `FxButton` in a card example) are not required. `index.md` shows import
  path and symbols per page (no symbol-to-path mapping for Dialog & Confirm).
- **Migration matching by symbols** – a row lands on the page whose `symbols` contain the row's first @flxg/ui name
  (kebab-case selector equals class name); prefix matching is only the fallback for directives without a symbol. The
  generator fails when a MIGRATION row lands on no page. Search index keywords changed (intended): `field` gained
  p-iconfield, p-inputicon, pInputText, p-inputgroup, p-inputgroup-addon, p-floatlabel, p-iftalabel (p-inputgroup
  left `input`), `tag` gained p-overlaybadge, `dialog` gained p-dialog. Calendar rows land on datepicker.
- **Tailwind `@source not`** – works in the installed Tailwind 4.3.5 (tested: a class in `resources/*.md` is no longer
  generated, one in a `.ts` file still is). Added `@source not '../node_modules/@flxg/ui/resources';` to
  best-practices, the getting-started snippet, the theme.css header and the README. Apps that keep only the plain
  `@source` get the classes of the example code in their CSS (small, harmless).
- **Demo descriptions** go through `plainText` like intros. Showcase descriptions render as plain text, so tag names in
  them were reworded instead of wrapped in `<code>` (dialog: "an ng-template with the fxDialogContent directive").
  Alternative: render descriptions as HTML in `ScDemo`.
- **Neutral wording** – removed "this showcase keeps the defaults", "(as here)", "is the last demo".
- **Theming** – intro and theme.css header now say to set the matching `-contrast` token too.
- **Unverified PrimeNG notes** – drawer "Unlike PrimeNG, focus is still trapped" was never checked against PrimeNG (M7
  open question): the showcase text no longer compares, MIGRATION says "(not verified against PrimeNG)". The tabs note
  "like PrimeNG 22" was read on primeng.dev (v22.1.5, M7 plan) and stays.
- **Generator** – output is rendered in memory and written only when everything worked; snippet files are evaluated
  after cutting their import declarations.

## Theme designer

Plan `docs/plans/theme-designer.md` – defaults: showcase page (no library code), token list checked against
theme.css at build time, defaults read live via getComputedStyle, raw CSS text + native color picker per token,
overrides applied app-wide via one `<style>` element and kept in localStorage, export of changed tokens only, WCAG
contrast hint per `*-contrast` pair. Not built: importing a pasted CSS block, a "custom theme active" banner on other
pages.

Decisions taken while implementing (all in `projects/showcase/src/app/pages/theme-designer/`):

- **Sidebar controls vs. designer** – the sidebar's primary/radius controls set inline variables on `<html>`, which
  would beat the designer's `:root` rules. Taken: the live `<style>` uses `!important` (the export does not). So a
  designer override wins over the sidebar presets. Alternative: remove the sidebar controls.
- **Agent docs** – the page is a tool without code or API rows. Taken: `build-agent-docs.mjs` skips it (also in its
  index check). Alternative: generate a short guide.
- **Preview** – reuses `theming/theme-sample.ts` plus select, tags, two messages and a 3-row table, in a `light` and
  a `dark` scope side by side. Found a library bug on the way: in a scoped `.dark` subtree the control background
  (`--fx-control-bg: var(--fx-bg)`) stayed light, because it was resolved at `:root`. **Fixed** in theme.css: the
  derived tokens (ring color, control bg/border/disabled bg) are declared again on every theme scope (`:root`,
  `.light`, `.dark`, `[data-theme]`). Still not covered: a custom scope like `.admin-area { --fx-primary: … }`
  does not recompute `--fx-ring-color` (would need the derived tokens on `*` or in the components).
- **Color picker** drops alpha (`#rrggbb` only); tokens with alpha (backdrop, ring) keep the typed text value.
- **Contrast hint** is shown on the `*-contrast` rows only; for the dark primary pair it reads 6.40:1. The 3.48:1 measured in the M7 check came from the
  showcase's purple primary preset (sidebar), not from the theme defaults – ROADMAP TODO corrected.
- **Light selector** (review fix) – `:root` also matches `<html class="dark">`, and our unlayered rules beat the
  layered `.dark` block. Taken: the light block (live and export) uses `:root:not(.dark, [data-theme='dark'])`,
  `.light`, `[data-theme='light']`. Nested `.light` in `.dark` and the side-by-side preview still follow their block.
- **Validation** – a value is stored only when it passes `CSS.supports` for the token kind (color, width for lengths,
  box-shadow, transition) and a bracket / `{};<` check (`CSS.supports` accepts unclosed functions); otherwise the row
  shows an error and keeps the previous value. Stored data is sanitized on load (plain objects, `--fx-*` keys, safe
  strings). Alternative: validate only on blur.
- **Derived tokens** – documented trade-off (theme.css header, ARCHITECTURE, theming page, best-practices): custom
  scopes do not recompute `--fx-ring-color` / `--fx-control-*`; an override on `:root` must be repeated for `.dark`.
- **a11y** – reset buttons and the contrast ratio have text for screen readers; copy shows "Copy failed" on errors.
- **Layout** – preview first, then the token tabs (Light / Dark, all rows rendered), then export. "Reset all" sits
  above the tabs. Text input applies on every keystroke.

## Other

## Docs layout + motion (parallel run, 2026-11-26)

- **Reduced motion** – the plan said "fade only, no translate/scale". Taken: under `prefers-reduced-motion` all
  duration tokens are `0ms`, so enter/leave are instant (stricter than fade-only). Alternative: keep a short opacity
  fade (needs its own non-zero token). **Owner decision 2026-11-26:** keep instant.
- **Toast time limit (WCAG 2.2.1)** – hover/focus pauses the toast, but keyboard users rarely reach a toast before it
  disappears. **Owner decision 2026-11-26:** default `life` raised from 4000 to 8000 ms (hover/focus still pauses).
- **Phone drawer focus** – after a link click in the drawer the CDK returns focus to the menu button (verified); no
  extra "focus main" logic.

## M8 follow-ups (docs/plans/m8-followups.md)

- **Removing a parent chip in TreeSelect (checkbox mode)** – the trigger now shows only top-most checked nodes, so a
  parent chip stands for its subtree. Taken: removing it unchecks the whole subtree (as before), `nodeUnselect`
  carries only the parent; documented in JSDoc, API row and MIGRATION. Alternative: emit `nodeUnselect` per removed
  node, or show every checked node again.
- **Invalid state from ngModel / reactive forms (step 3)** – `FxFormControl` and `fxInput` read the bound `NgControl`
  after the first render. Taken: swapping `[formControl]` to another control at runtime is not followed (documented
  limitation, no DoCheck hook); no extra `data-fx-invalid` host attribute (`aria-invalid` is the styling hook);
  FloatLabel / IftaLabel only turn red for controls that set `aria-invalid` (fxInput and our components), not for a
  plain native input. Alternatives: follow control swaps via a check hook; keep a host attribute for apps.
- **Theme designer: component hooks** (owner 2026-11-27): only preset tokens (`-text`, `-shade`,
  `--fx-button-radius`) are in the "Optional overrides" group; component hooks such as `--fx-card-radius` stay in the
  API tab of their page.
- **Slider forms demo** – taken: the slider's forms demo lives on the slider page only, not on the shared forms
  integration page. Alternative: add it there too.
