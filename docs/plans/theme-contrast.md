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

## Follow-up after review (owner decisions 2026-11-26)

Review findings: severity **text on tinted surfaces** fails in light (button outlined/text hover 10 % tint 4.19–4.42,
active 18 % tint 3.76–3.96; menu danger item on `--fx-bg-emphasis` 3.88; showcase active sidebar link
primary-on-primary-subtle 4.30; calendar today on hover 4.62 default / 4.42 green preset). Warn as a **graphic**
(status icon, borders, toast accent) is 2.29:1 on white (WCAG 1.4.11 needs 3:1). The designer's dark preview ignores
the accent preset.

Decisions:

- **Text color for every severity, derived, theme-aware:** the default text color of a severity becomes
  `color-mix(in oklab, var(--fx-<sev>) P%, var(--fx-fg))` – darker in light (fg is dark), lighter in dark (fg is
  light), and it follows overrides and the showcase presets automatically. Pick one P (start ~80 %) so that every
  severity, the showcase presets and the default reach ≥ 4.5:1 on `--fx-bg`, on the 10 %/18 % hover/active tints,
  on the 12–14 % subtle tints and on `--fx-bg-emphasis`, in light and dark. An explicit `--fx-<sev>-text` still wins
  (`var(--fx-<sev>-text, <mix>)`); keep `--fx-warn-text` light only if the mix cannot reach AA for warn, and **remove
  the dark `--fx-warn-text`** (review F4: it blocks `--fx-warn` overrides in dark).
- Expose it as Tailwind colors (`text-fx-primary-text`, `text-fx-danger-text`, …) in `@theme inline` and switch
  **all text uses** of severity colors: `text-fx-primary` / `text-fx-danger` in menu, field labels, tabs, calendar,
  listbox, stepper, column filter, showcase sidebar active link + brand, and `--_fx-c-text` in `FX_SEVERITY_VARS`.
  Icons, borders and backgrounds keep the base color.
- **Warn base darker in light:** `--fx-warn: oklch(0.65 0.16 70)` (3.33:1 on white as a graphic, 4.85:1 with the dark
  contrast text). Re-check solid warn and the toast accent.
- **check-contrast.mjs** additionally checks: text on hover (10 %) and active (18 %) tints, on `--fx-bg-emphasis`,
  and non-text 3:1 for the base colors on `--fx-bg` (both modes). Read the mix percentages from one shared place if
  that is simple (otherwise keep them as constants with a comment naming the source files).
- **Presets reach scoped previews:** `primaryPresetCss` also writes the value for `.light` / `[data-theme='light']`
  and `.dark` / `[data-theme='dark']` scopes (review F8/F9), so the theme designer previews and the theming sample
  follow the selected accent; the designer's own overrides still win.
- Small review items: stale comment in `theme-designer/theme-css.ts:23` (no inline variables any more); MIGRATION and
  the theme.css header: overriding a severity base changes its text color too (derived), `--fx-<sev>-text` pins it.

Steps: 5. derived text colors + all text users switched + warn base; 6. check-contrast extended; 7. presets in scopes

- small items; 8. browser check (main session / showcase-reviewer).

## Second follow-up (owner decisions 2026-11-26, after code + browser review of steps 5–7)

- **Solid hover/active away from the contrast text (generic):** solid hover/active must keep ≥ 4.5:1 with
  `--_fx-c-contrast`. Today they always mix toward `--fx-fg` (darker in light) – light warn (dark contrast text) drops
  to 3.82 / 3.09. Rule: mix toward the color _opposite_ to the contrast text. Implement with an optional per-severity
  token (e.g. `--fx-<sev>-shade`, default `var(--fx-fg)`; light warn sets it to a light value such as `--fx-bg`
  or white) exposed through `FX_SEVERITY_VARS` as `--_fx-c-shade`; button solid hover/active (and any other solid
  hover, grep `85%` / `72%`) use it. Dark mode: all contrast texts are dark and fg is light, so the default already
  lightens – verify.
- **Derived text mixes with neutral black/white instead of `--fx-fg`** so the hue stays saturated (warn looked grey):
  light `color-mix(in oklab, var(--fx-<sev>) P%, black)`, dark `… P%, white` (declare the mix target as a token per
  theme scope, e.g. `--fx-text-mix: black` / `white`). Re-pick P with the script (all severities + presets, all
  surfaces) – record the chosen P and the reason (which pair is the limit) in this plan.
- **Graphics on tints:** check-contrast also checks the base color as a graphic (3:1) on the subtle tints (message
  12 %, tag 14 %) – the browser check measured the light warn status icon on the message tint at 2.93:1. Fix by the
  simplest generic means (e.g. status icon uses `--_fx-c-text`, or keep base and adjust), state which.
- **check-contrast:** also solid hover (85 %) and active (72 %) with the contrast token; read the text mix per
  severity (not only from primary); assert the preset regex found ≥ 1 preset (and labels with spaces work).
- **Preset selector:** use the same light selector list as `THEME_SELECTORS.light` in `theme-designer/theme-css.ts`
  (`:root:not(.dark, [data-theme='dark'])`, …) so `<html data-theme="dark">` gets the dark preset.
- Small: `FILTER_BUTTON_ACTIVE` funnel icon back to the base color (graphic); MIGRATION: fix the warn wording (warn
  was darkened for the 3:1 graphic rule, it keeps dark contrast text) and add one sentence that tag/message text now
  uses the derived text color directly (pinned `--fx-<sev>-text` shows at full strength); theming page + best
  practices: mention `--fx-<sev>-text` / `text-fx-<sev>-text`; ARCHITECTURE: the hover/active rule.
- Not contrast (browser check): in the menu demo "Edit" stayed highlighted while "Delete" was hovered – check
  whether that is the CDK keyboard-active item plus hover (two highlights) and report; fix only if trivial.

Steps: 9. shade rule + text mix + graphics on tints; 10. check-contrast extensions; 11. presets selector + small
items; 12. browser check (main session).

### Result of steps 9 and 10 (implementer)

- Text mix: P = **75 %** with neutral `--fx-text-mix` (black light / white dark). Limiting pair: light warn text on
  `--fx-bg-emphasis` (5.28 at 75 %, 4.60 at 80 %, fails at 85 %). Status icon uses `--_fx-c-text` (graphic on the message
  tint); the script therefore checks text, not the base color, on the subtle tints.
- Shade: `--fx-warn-shade: oklch(1 0 0)` in light (solid warn hover 5.95, active 7.07); dark inherits it and lightens too.
- The script models alpha compositing (sRGB gamma space) for the 10 % / 18 % button tints; steps 9 and 10 are one commit
  because `prebuild` runs the script and the old script does not understand the new tokens.
- Menu: items use `hover:` and `focus:` for the same highlight; CDK focuses the first item on open and a hover does not
  move focus, so "Edit" (focused) and "Delete" (hovered) were both highlighted. Fixed with `focus-visible:`.
