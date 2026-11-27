# Theme designer: optional (preset-only) tokens – implementation plan

Status: planned (2026-11-27, owner picked the ROADMAP TODO). Written for `milestone-implementer`, one commit.
"How to work" of `docs/plans/M3.md` applies. Runs in parallel with `docs/plans/slider-timeline.md` – touch only the
files listed here.

## Problem

Presets set tokens that `theme.css` does not declare, so `THEME_TOKENS` and the designer do not know them:
`--fx-button-radius` (Soft), `--fx-<severity>-text` (all six; theme.css only uses them as optional overrides inside
`--color-fx-<sev>-text: var(--fx-<sev>-text, color-mix(…))`) and `--fx-<severity>-shade` (only `warn-shade` is
declared). A user cannot edit what Relief / Soft / Sharp pin, and cannot pin a severity text color on the default
theme.

## Decisions (defaults, owner may veto)

- **New group "Optional overrides"** at the end of `THEME_TOKENS`
  (`projects/showcase/src/app/pages/theme-designer/theme-tokens.ts`), marked `optional: true` on the token type.
  Content: every `--fx-*` custom property that is read with a fallback (`var(--fx-x, …)`) in `theme.css` or set in
  `projects/ui/styles/themes/*.css` but not declared in theme.css – collect the real list with grep, do not guess
  (expected: the six `-text`, the `-shade` ones besides warn, `button-radius`, maybe typography hooks such as
  `--fx-text-transform` – those "hook" comments are already listed, check).
- **Editor behavior for optional tokens:** the row shows "derived" (placeholder = the computed value of the
  consuming property, e.g. `--color-fx-primary-text`, or the preset's value when a preset sets it) and an empty
  input; typing a value pins it (written to the overrides like any token); a "reset" clears the pin. Color tokens
  keep the color picker. Per-mode like the other colors; `button-radius` mode-independent.
- **Export** includes pinned optional tokens like any changed token.
- **Build check** (`scripts/check-theme-tokens.mjs`): also collect tokens used with a fallback in theme.css and
  tokens set in `themes/*.css`; each must be either declared in theme.css (normal group) or listed as optional.
  Optional tokens must not be declared in theme.css. Fail with a clear message.
- **Contrast hint:** `-text` tokens get the same WCAG hint against their background (`--fx-bg` / tinted bg) if the
  existing hint mechanism supports pairs; otherwise skip and note it.
- **Docs:** theming page / theme.css header comment already explain the optional tokens – add one sentence to the
  designer page intro ("Optional overrides are empty unless a preset or you pin them"). ROADMAP is the main
  session's.

## Tests

- theme-overrides or token-row spec: pinning an optional token writes it to the override CSS / export; clearing
  removes it.
- The build check is the guard for the list (no unit test needed for it).

## Open questions

- Done: 12 optional tokens (six `-text`, five `-shade` besides warn, `button-radius`); list is the literal
  `OPTIONAL_NAMES` array in `optional-tokens.ts` (own file, theme-tokens.ts is at the 150-line limit). Derived values
  are CSS expressions resolved at the probe, so the dark tab shows dark-derived colors. Contrast hint: `-text` on
  `--fx-bg`; `-shade` has none.
- Per-component hooks (`--fx-card-radius`, `--fx-toast-width`, … read with a fallback in components) are not in the
  designer; only theme.css and `themes/*.css` are checked. Add them as optional tokens too?
- Not checked visually (no dev server): placeholder text "derived: color-mix(…)" is long in the narrow input.
- Review fixes: the Theme menu handover pins `--fx-primary-text` only for an accent with a real `text` value (a preset
  that sets its own primary-text then keeps it under other accents; check visually). The `-shade` tokens of
  success/info/danger are only read in `projects/ui/src/lib/types.ts`, so the build check also scans library `.ts`
  sources (no specs, comments stripped) for `var(--fx-<severity>-…, fallback)`; other `--fx-*` fallbacks there are
  per-component hooks and stay out until the owner decides. Optional tokens nobody reads or sets fail the check, and
  the `TEXT_MIX` percentages are compared with theme.css.
- Browser-check follow-up: below `sm` a token row stacks the name on its own line above input, picker, contrast and
  reset; optional tokens pinned by the active preset show `preset: <value>` in the placeholder (unset ones keep
  `derived: <value>`); page-header import lines wrap (`whitespace-normal break-words`) instead of clipping.
- Browser-check fix: the placeholder of optional tokens is now just the value (no "derived:"/"preset:" prefix); the source is in the input's `title` ("Derived from …: value" / "Preset: value"). Not re-checked in a browser.
