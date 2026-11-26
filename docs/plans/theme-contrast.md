# Theme contrast (WCAG AA): implementation plan

Status: decided (2026-11-26), not started. Written for `milestone-implementer` (one commit per step). Read
`CLAUDE.md`, `docs/CONVENTIONS.md`, `docs/TESTING.md` and the theming section of `docs/ARCHITECTURE.md` first.

## Goal

Every severity combination of the default theme reaches **4.5:1** for text (WCAG AA, small text) in light and dark,
and the showcase accent presets do too. Measured by the main session with an OKLCH → sRGB → relative-luminance
script (sRGB linear values from OKLab are already linear – do not gamma-decode them again):

| Light (current)                         | Ratio | Target                                      |
| --------------------------------------- | ----- | ------------------------------------------- |
| white on `--fx-success` (0.6 0.15 155)  | 3.68  | `--fx-success: oklch(0.53 0.15 155)` → 4.82 |
| white on `--fx-info` (0.6 0.13 235)     | 3.85  | `--fx-info: oklch(0.53 0.13 235)` → 5.06    |
| warn as text, subtle variant            | 3.64  | new `--fx-warn-text` (see below)            |
| warn as text, outlined variant          | 2.29  | new `--fx-warn-text`                        |
| everything else (solid/subtle/outlined) | ≥4.76 | unchanged                                   |

Dark: all combinations already ≥ 5.0 – unchanged.

## Decisions (owner, 2026-11-26)

- **Darken the backgrounds** of success and info in light mode (text stays white). Dark mode unchanged.
- **Warn gets its own text token:** `--fx-warn-text` (dark amber, start at `oklch(0.5 0.12 60)` and verify ≥ 4.5:1
  as outlined text on `--fx-bg` and as subtle text on the 14 % tint; dark mode: a light amber that passes on the dark
  bg, or leave it undefined if `--fx-warn` already passes there). Solid warn stays yellow with dark contrast text.
- Generic mechanism, no per-severity special cases in components: `FX_SEVERITY_VARS` (`projects/ui/src/lib/types.ts`)
  additionally sets `[--_fx-c-text:var(--fx-<sev>-text,var(--fx-<sev>))]` for every severity. Only `--fx-warn-text`
  is declared in theme.css; the others fall back to the base color. Components that render the severity color **as
  text** switch from `--_fx-c` to `--_fx-c-text`: button outlined/text variants (`button.styles.ts`), tag outlined and
  subtle (`tag.ts`), message (`message.styles.ts`, the subtle mix uses `--_fx-c-text`). Icons/borders/backgrounds keep
  `--_fx-c` (non-text, 3:1 rule). Check other users of `--_fx-c` (grep) and decide per case: text → `-text`.
- **Showcase accent presets** (`layout/sidebar-content.ts`, `theme.service.ts`): a single inline `--fx-primary` on
  `<html>` cannot pass in both modes. Presets get a light and a dark value and are applied via one `<style>` element
  (`:root:not(.dark){--fx-primary:L} :root.dark{--fx-primary:D}`) instead of an inline style; contrast tokens stay at
  the theme defaults. Values (measured): green `0.53 0.15 155` / `0.72 0.15 155`, violet `0.55 0.22 300` /
  `0.7 0.17 300`, orange `0.55 0.17 45` / `0.72 0.16 50`, red `0.55 0.21 25` / `0.68 0.19 25`. The `sc-primary`
  localStorage key stores the preset label (old values fall back to Default).

## Steps

1. **Tokens + `--_fx-c-text`:** theme.css values (light success/info, `--fx-warn-text` light/dark), the severity
   vars, components switched to `--_fx-c-text`, theme designer token list (`theme-tokens.ts`; the token check in the
   build demands it), theming page token snippet, ARCHITECTURE note (text vs. non-text severity color), MIGRATION
   note (`--fx-<sev>-text` override exists; success/info are darker).
2. **Contrast check script:** `scripts/check-contrast.mjs` (run in `prebuild` next to the theme-token check) parses
   the default light/dark severity tokens from theme.css and fails the build below 4.5:1 for: contrast token on base
   (solid), text token on bg (outlined), subtle text mix on subtle bg mix (use the same mix percentages as the
   components). Keep it under 150 lines; no new dependencies.
3. **Showcase presets per mode** as described above.
4. **Browser check:** tag, message, button pages (all severities, all variants) in light and dark, plus the presets –
   use the theme designer's contrast hint where it applies; ROADMAP is ticked by the main session.

## Tests

No unit tests for colors (TESTING.md); the build script in step 2 is the regression guard.

## Open questions (fill in while implementing)
