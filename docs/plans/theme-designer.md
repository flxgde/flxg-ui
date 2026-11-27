# Showcase theme designer: implementation plan

Status: implemented (2026-11-26), owner gave a free hand ("simplest recommended way, collect questions" –
`docs/plans/owner-questions.md`). Implement after `docs/plans/agent-docs.md`. Written for an implementing agent;
"How to work" of `docs/plans/M3.md` applies.

ROADMAP TODO: edit every theme token of `theme.css` (colors, radii, sizes, fonts, light + dark) live, preview on the
showcase components, export the result as a CSS block of `--fx-*` overrides.

## Decisions (taken as defaults – listed in owner-questions.md)

- **A showcase page `theme-designer`** (nav group `Start`, after Theming). No library code – the designer is a docs
  tool. Built with our own components (dogfooding): `fx-tabs` (Light / Dark), `fxInput`, `fxButton`, `fx-panel` or
  `fx-card` per token group.
- **Token model from `theme.css`:** a TS constant `THEME_TOKENS` (`pages/theme-designer/theme-tokens.ts`) lists every
  `--fx-*` token of the `:root` and `.dark` blocks with `group` (Brand & severities, Surfaces & text, Shape &
  effects, Form controls – the comment headings in theme.css) and `kind` (`color` | `length` | `shadow` | `other`).
  Default values are **not** copied: they are read at runtime with `getComputedStyle` from two hidden probe elements
  (`class="light"` and `class="dark"`). A build-time check in `scripts/check-examples.mjs`' neighbour
  `scripts/check-theme-tokens.mjs` (called from the search index script) fails when theme.css has a token that
  `THEME_TOKENS` lacks or vice versa – so new tokens cannot be forgotten.
- **Editing:** one row per token: name, a text input with the raw CSS value (any CSS: `oklch(...)`, `#hex`,
  `var(--fx-…)`), for `color` tokens additionally a native `<input type="color">` that writes `#rrggbb` (converting
  the current value to hex via a canvas for the swatch), a reset button per changed token. Light and dark are two
  separate override sets (tabs) for colors and shadows; mode-independent tokens are one shared set (see
  [theme-designer-shared.md](theme-designer-shared.md)).
- **Live preview everywhere:** the overrides are applied by one `<style id="fx-theme-designer">` element in
  `document.head` with `:root, .light, [data-theme='light'] { … }` and `.dark, [data-theme='dark'] { … }` blocks –
  so the whole showcase (every page) shows the theme while the overrides exist. A small banner in the page header
  ("Custom theme active – Reset") is **not** built; the designer page has "Reset all".
- **Persistence:** overrides are kept in `localStorage` (`fx-theme-designer`) and re-applied on app start by a tiny
  service (`ScThemeOverrides`, `providedIn: 'root'`, initialised from the app component).
- **Preview on the page:** a sample area with the existing `theming/theme-sample.ts` (move/copy as needed) plus a few
  more components (select, checkbox, toggle, tag, message, table with 3 rows) in a `fx-card`, rendered once in light
  and once in dark side by side (`class="light"` / `class="dark"` wrappers).
- **Export:** a read-only code block (`sc-code-block`, lang `css`) with only the changed tokens, in the theme.css
  selector shape, plus a Copy button; empty state text when nothing is changed. Import of a pasted CSS block is
  **not** built (owner question).
- **Contrast hint:** for each `*-contrast` token pair, show the WCAG contrast ratio of `--fx-<name>-contrast` on
  `--fx-<name>` next to the token (computed from the resolved colors via canvas), red when < 4.5. This also makes the
  open dark-mode primary contrast TODO visible.

## Steps (one commit each; lint, test, build green)

1. `THEME_TOKENS` + `check-theme-tokens.mjs` + `ScThemeOverrides` (style element, localStorage, apply on start) +
   test: setting an override writes the `<style>` content with the right selector block, reset removes it, a stored
   override is applied on service creation.
2. The page: token groups, light/dark tabs, editing, reset, preview, export, contrast hint. Nav + route. Search index
   needs `sc-demo` / `sc-api` sections on the page: use `sc-demo` sections without `example`/`code` (preview only).
   Browser check on the second dev server (port 4041 while the owner is away): change primary, radius and a dark
   token, see other pages follow, reload keeps it, export block correct, reset all.
3. Wrap-up: ROADMAP tick, ARCHITECTURE short note, CONVENTIONS nothing.

## Tests

Only the `ScThemeOverrides` test (step 1). The page is a tool, checked in the browser.

## Open questions

All decisions taken while implementing are in `docs/plans/owner-questions.md` → Theme designer.
