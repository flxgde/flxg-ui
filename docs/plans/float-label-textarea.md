# Float label for textareas: implementation plan

Status: done 2026-11-27 (merged; browser check open – Chrome not connected). One step, runs in its own git worktree in parallel to the menu work. Read `CLAUDE.md`,
`docs/CONVENTIONS.md`, `docs/TESTING.md`, `docs/ARCHITECTURE.md` and `docs/plans/M3.md` ("How to work" applies).

ROADMAP item: "Float label for textareas and later for DatePicker (currently single-line fields; Select /
MultiSelect work)". Current state: `projects/ui/field/float-label.ts` + `field.styles.ts` (`FLOAT_LABEL_VARIANTS`
for `over` / `in` / `on`): the inactive label is vertically centered (`top-1/2 -translate-y-1/2`), which is wrong for
a multi-line `<textarea fxInput>` (the label sits in the middle of a tall box). `fx-ifta-label` probably has the same
issue – check and fix it the same way.

## Design (main session, simplest option)

- Pure CSS in `field.styles.ts`: when the direct child is a `textarea` (`:has(>textarea)`), the inactive label sits
  at the first text line (top aligned to the textarea's padding, no vertical centering); the active positions of the
  three variants stay as they are; `in` gives the textarea enough top padding for the small label (like `SELECT_IN`
  does for the select). No TS changes unless a test shows one is needed (`fxInput` on a textarea already provides
  `FX_FIELD_CONTROL` – verify).
- Resizing the textarea (`resize-y`) must not move the label; RTL works (logical properties only).
- DatePicker stays out of scope (ROADMAP keeps "later for DatePicker").

## Files you may touch

`projects/ui/field/**`, `projects/showcase/src/app/pages/<float label / field page>/**` (find the page that shows
FloatLabel / IftaLabel), `docs/MIGRATION.md` (float label / ifta label rows only), `docs/ARCHITECTURE.md` (field
section only), this plan. Not: `theme.css`, `projects/ui/styles/**`, `projects/ui/menu/**`,
`projects/ui/schematics/**`, `docs/ROADMAP.md`, `docs/plans/owner-questions.md`, shared showcase infrastructure.

## Tasks

- Styles as above for `fx-float-label` (all three variants) and `fx-ifta-label`.
- Tests (behaviour only, no CSS classes – see TESTING.md): `data-active` toggles for a textarea on focus / input /
  ngModel value, and the label stays connected (`for` / `id`). Layout itself is checked in the browser.
- Showcase: a textarea example per variant in the existing FloatLabel / IftaLabel demos (or one new demo), API text
  "single-line fields" updated.
- Browser check on your own dev server port: all variants with an empty / filled / focused textarea, resized
  textarea, invalid state, light + dark, Relief / Soft presets, RTL if available. Chrome may not be connected – then
  say what was not checked.

## Open questions

- Resolved after review: the resting label's line box is aligned with the textarea's first text line. The textarea
  size classes carry `fx-ta-sm|md|lg` markers (`INPUT_TEXTAREA_SIZES`), the float label selects them via
  `:has(>textarea.fx-ta-*)`. Resting `top` (1px border + top padding), label line height = text line height:
  over / on: sm 5px (leading 20), md 9px (20), lg 11px (24); in: 25px for all sizes (`pt-6`; leading 20 / 20 / 24).
  The active `in` label over a textarea is an opaque strip (control background) so scrolled text does not run
  under it. Line height and block padding are in the label's transition list.
- Not browser-checked (Chrome extension not connected): all of the above is computed, not measured.
