# Inplace + page header import line: implementation plan

Status: done (2026-11-27), reviewed; browser check in progress. Written for `milestone-implementer`; "How to work" of
`docs/plans/M3.md` and the new-component checklist of `docs/CONVENTIONS.md` apply. Runs in a worktree in parallel
with `docs/plans/m0-m2-fixes.md` (dialog, toast, theme.css, showcase layout) – do not touch those files.

## Goal

1. `@flxg/ui/inplace`: PrimeNG's Inplace (1× in the app) – a display element that switches to editable / detailed
   content on click and back.
2. Showcase page header: show only the bundle import (e.g. `import { FX_TABLE } from '@flxg/ui/table'`; the single
   symbol for entry points without a bundle) and reveal the full list of single imports with `fx-inplace`.

## Decisions (defaults, owner may veto)

- **API** (check against https://primeng.dev/llms/components/inplace.md and map 1:1 where it fits, signals only):
  `fx-inplace` with `[(active)]` (model), `disabled`, `closable` (shows a close button in content mode),
  outputs `activated` / `deactivated`, methods `activate()` / `deactivate()`; templates via directives
  `ng-template fxInplaceDisplay` and `ng-template fxInplaceContent` (bundle `FX_INPLACE` + `FxInplaceModule` like the
  other entry points with more than one directive).
- **A11y:** the display part is a plain native `<button type="button">` (keyboard for free; no `aria-expanded`,
  the button itself is replaced); after activation focus moves to the first focusable element of the
  content (or the content container with `tabindex=-1`); on deactivate (close button or Escape inside the content)
  focus returns to the display button. Escape deactivates only when `closable` is set (like the close button).
- **Look:** display button styled as inline text with a hover background and the focus ring; no new theme tokens
  unless needed (reuse `--fx-radius-sm`, hover shade); motion via the existing motion tokens.
- **Header import line (`ScPage`):** new optional input `bundle` on `sc-page` (e.g. `bundle="FX_TABLE"`); when set,
  the header shows `import { FX_TABLE } from '…'` as the display part and the content part shows the current full
  `symbols` line. Without `bundle` (single-symbol pages) nothing changes. Set `bundle` on every page whose entry point
  exports an `FX_*` bundle (`grep -r "export const FX_" projects/ui`). The agent docs / search index keep using
  `symbols` – check `scripts/search-index-parse.mjs` parses `sc-page` attributes robustly with the new one.
- **Docs:** showcase page `inplace` (basic, closable, with an input inside, disabled), API tab, MIGRATION row
  (`p-inplace`), nav entry, agent docs regenerate automatically; ROADMAP is edited by the main session.

## Steps

1. `fx-inplace` entry point + showcase page + MIGRATION + tests (activate by click / Enter, focus moves into the
   content, close button and Escape return focus to the display, `disabled` blocks activation).
2. `ScPage` bundle import with `fx-inplace`, `bundle` set on the pages, one showcase test (bundle line shown, click
   reveals the symbols line).

## Open questions

- Step 1: outputs are `(activated)` / `(deactivated)` (past tense like the other entry points; no collision with the methods). Focus moves only on `activate()` / click / `deactivate()`, not when `[(active)]` is set from outside. No default-slot fallback for the display part (templates only).
- Step 2 follow-up: `symbols` uses the same `·` separator as `importPath` (one group per entry point, e.g. `symbols="FX_DIALOG, … · FxConfirm"`); `ScPage` renders one import line per entry, the bundle line stays the first entry. Group count must equal path count (`importGroups` in `scripts/search-index-parse.mjs` throws otherwise); agent docs list "Import from `<path>`: symbols" per entry and the example-import check runs per entry. Bundle chip: `-my-0.5` on the `fx-inplace` cancels the button padding; a 0.45 px offset remains (8.4 vs 8.0 px below the h1, measured on /table vs /button), judged negligible.
