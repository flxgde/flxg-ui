# Table: multi sort without ctrl / meta (touch): implementation plan

Status: done 2026-11-27 (reviewed, browser-checked with mouse clicks; touch not emulated). One step. Read `CLAUDE.md`, `docs/CONVENTIONS.md`, `docs/TESTING.md`,
`docs/ARCHITECTURE.md` (table section) and `docs/plans/M5.md` ("How to work" of `docs/plans/M3.md` applies).

ROADMAP item: "Table: touch-friendly multi sort (ctrl / meta click is awkward on touch) – a toggle, or always
additive in `multiple` mode". Today (`projects/ui/table/table-data.ts` `toggleSort`): with `sortMode="multiple"` a
ctrl / meta click adds a column, a plain click sorts by that column only (like PrimeNG).

## Decision (owner, 2026-11-27)

- **New input, default unchanged:** `additiveSort` (boolean, default `false`, `booleanAttribute`) on the table. With
  `sortMode="multiple"` and `additiveSort`, every click / Enter / Space on a sortable header adds the column or
  cycles it (asc → desc, and → removed when `removableSort` is set; without `removableSort` it stays asc ↔ desc), as
  if ctrl / meta were pressed. The app decides when to set it (e.g. on touch devices). With `sortMode="single"` the
  input has no effect (document it). Clearing all sort columns stays the existing API (check `FxTableApi` / state
  reset – if there is no simple way, add nothing and list it under Open questions).

## Files you may touch

`projects/ui/table/**`, `projects/showcase/src/app/pages/table/**`, `docs/MIGRATION.md` (table row only, note: no
PrimeNG equivalent – an @flxg/ui addition), `docs/ARCHITECTURE.md` (table section only), this plan.

## Tasks

- Input + `toggleSort` change; the sortable header's accessible description / sort order indicator still correct for
  several columns (check what the header shows today for multi sort – order badges?).
- Tests (behaviour): with `additiveSort` two plain clicks on two headers sort by both (order kept); a third click on
  the first header flips its order; with `removableSort` the cycle ends in "removed"; without `additiveSort` a plain
  click still replaces the sort.
- Showcase: extend the multi sort demo with a toggle for `additiveSort` (`*.example.ts`), API row.
- Browser check on a dev server port (Chrome is connected – use it; :4300 may already run from main, otherwise
  start one; never touch :4200), incl. touch emulation if the tools allow it, otherwise mouse clicks.

## Open questions

- Clearing all sort columns: no dedicated API; apps set `state` (e.g. `{ ...state, multiSort: [] }`) – nothing added. Config-mode headers show a priority badge for multi sort (`aria-hidden`), template-mode headers (`th[fxSortable]`) show none; the priority is not exposed to screen readers in either mode (pre-existing, ROADMAP item).
