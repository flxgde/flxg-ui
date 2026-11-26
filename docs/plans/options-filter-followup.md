# Options filter – follow-up (review findings of commit 5c728ad)

Status: planned (2026-11-26). One step, one commit.
Written for an implementing agent. Read `CLAUDE.md`, `docs/CONVENTIONS.md`, `docs/TESTING.md` and
`docs/plans/table-filter-panel.md` (step 3b and its deviations) first.

Source: code review and browser check of the built-in `filter: 'options'` (commit `5c728ad`). Everything works; these
are the agreed fixes.

## 1. No double scrolling in the filter panel

Problem: the options list (`OPTIONS_LIST` in `projects/ui/table/table-options-filter.styles.ts`) has `max-h-60` and
its own scrollbar. Inside the filter panel the panel body (`FILTER_PANEL_BODY`) scrolls as well, so the country list
scrolls inside a scrolling panel, and the wheel chains from the list to the panel and then to the page.

Fix:

- `OPTIONS_LIST`: replace `max-h-60` with `max-h-[var(--fx-options-max-h,15rem)]` and add `overscroll-contain`
  (in the popover the list keeps its 15rem limit and the wheel no longer scrolls the page behind it).
- `FILTER_PANEL_BODY` (`table-filter-panel.styles.ts`): add `[--fx-options-max-h:none]`, so inside the panel the
  list has no own height limit and only the panel body scrolls.
- Document `--fx-options-max-h` where the table's CSS variables are documented (showcase API / styling section of
  the table page, next to `--fx-filter-panel-width`).

## 2. Disabled text buttons: readable instead of faint

Problem: a disabled `variant="text"` button ("Clear all" in the panel, "Clear" in the popover) is the primary color
at 55 % opacity: light purple on white in light mode, looks washed out.

Fix in `projects/ui/button/button.styles.ts` (library-wide for the text variant, intended):

- Move `disabled:opacity-55` and `aria-disabled:opacity-55` from `BUTTON_BASE` into the `solid` and `outlined`
  variants (keep their behavior exactly as now). Do not put conflicting opacity utilities on one element – the
  generated CSS order of two `disabled:opacity-*` classes is not under our control.
- `text` variant: disabled / aria-disabled shows `text-fx-fg-muted` at full opacity (gray, clearly not a primary
  action, still readable). `disabled:cursor-not-allowed` and `aria-disabled:pointer-events-none` stay in the base.
- No test for the colors (TESTING.md: never test CSS classes). Check the button page of the showcase still builds.

## 3. Tests (in `projects/ui/table/table-options-filter.spec.ts`, reuse its helpers)

1. **Hidden but selected stays selected** (most likely regression): 8+ options so the search shows; check option A,
   search so A is hidden, check visible option B → the filter value contains A and B; clear the search → A is still
   checked.
2. **Clear all in the panel clears an options filter:** `filterDisplay="panel"`, check an option, click "Clear all"
   → the filter is gone from the state, all rows are back, the checkbox is unchecked.

Keep them short; no more tests than these two.

## 4. Doc sentences

In the `filterOptions` / `filter` JSDoc of `projects/ui/table/column.ts` and in the options-filter row/note of
`docs/MIGRATION.md`:

- **Cell shape must match the option value:** the cell value is compared with the selected option values via
  `fxEquals` (`dataKey` is used only when both sides are objects). With `optionValue: 'id'` the cell must hold the id;
  with object options the cell must hold the object. Cells that are arrays (e.g. tags) are not supported by `in`
  – use a `custom` filter with a `filterFn` there.
- **Stale values:** a selected value that is no longer in `filterOptions` keeps filtering but is not visible in the
  list; "Clear" / "Clear all" removes it. A restored state whose value for an options column is not an array is not
  a valid options filter.

## 5. Cosmetics

- `projects/ui/table/index.ts`: alphabetical position of `export * from './table-options-filter'` (after
  `table-filter-template`).
- An import that was added in the middle of the local imports in one of the files changed by `5c728ad`
  (`git show 5c728ad -- projects/ui`): move it to the other package imports.

## Done

`npm run lint`, `npm test`, `npm run build` and `npm run search-index` pass; ROADMAP: no new item (this is a fix of
step 3b); then commit `fix(table): options filter follow-up (no double scrolling, readable disabled text buttons,
tests, docs)`. Not checked in a browser by the implementer – the reviewer / showcase check does that.

## Follow-up note

- `FILTER_PANEL_BODY` sets only the private `--_fx-options-max-h: none`; `OPTIONS_LIST` reads
  `var(--_fx-options-max-h, var(--fx-options-max-h, 15rem))`. The public `--fx-options-max-h` is therefore never
  blocked and stays overridable by consumers on any ancestor (CONVENTIONS: public `--fx-*` vars must not be blocked).
