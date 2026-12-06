# Audit fixes (repo audit 2026-12-06): implementation plan

Status: done (2026-12-06), all 7 steps reviewed and merged. Source: full-repo audit of 2026-12-06 (findings numbered 1–20 there; numbers kept below).
Owner order (2026-12-06): first the "should fix" findings (steps 1–4), then the "must fix" ones (steps 5–7).
Finding 20 (pass-through wrappers) and the numeric collator are not part of this plan.

Written for `milestone-implementer`, one step per run, one commit per step. "How to work" of `docs/plans/M3.md`
applies.

**Rule for every bug: prove it first.** Write the test that shows the bug and run it against the current code.

- Test fails → fix the code, the test passes now, keep it.
- Test passes (no bug) → do not change the code; drop the test unless it documents a non-obvious guarantee.
  Report "not reproducible" with the reason under "Open questions" of this file.

Performance findings (7, 8, 9) need no timing test: one behavior test that would break if the fix changed results
is enough (existing specs may already cover it – then none).

Keep every fix small. Line numbers are from commit `33df2bd`.

Parallel worktrees (CLAUDE.md): steps 1 + 3 have disjoint files, so do 2 + 4 and 5 + 7. Step 6 runs after step 1.

## Step 1 – Table data pipeline (findings 7, 14, 15, 16) – should fix

- **7 – re-sort on every page click.** `projects/ui/table/table-data.ts:55` `sortMeta` builds a new array on every
  `state` change (also `first`), so `sorted`, `filtered` and `allState` (`table-selection.ts`) recompute over all
  rows. Fix: `equal` on `sortMeta` (same length, same `field` + `order` per entry); read `filters` / `globalFilter`
  through their own `computed` with `equal: (a, b) => a.filters === b.filters && a.globalFilter === b.globalFilter`
  (`setPage`, sort and reorder spread the state and keep the `filters` reference – check that). Test: none needed
  if the existing sort/filter/paging specs still pass.
- **14 – date filter accepts non-ISO strings.** `table-date-match.ts:25` passes any string to `new Date()`
  (`"01.02.2026"` → 2 Jan in V8). `column.ts:48` says only ISO strings match. Fix: return `null` unless the string
  matches `/^\d{4}-\d{2}-\d{2}([T ]|$)/`. Test in `table-date-filter.spec.ts`: a `"01.02.2026"` cell never matches.
- **15 – filter count and filtering use different rules.** `table-filter.ts:36-39` (`isFilterActive`) vs `:64-66`
  (`matchesFilter`), and `table-data.ts:60-76` (all `filterable()` columns) vs the count in `table-filter-display.ts`
  (only columns with `filter`). Cases: an `in` filter with a non-array value counts as active but filters nothing; a
  programmatic filter on a column without `filter` filters rows but the count is 0 and "Clear all" is disabled.
  Fix: `in` with a non-array is inactive; pipeline and count use the same column set. Test: the second case – rows
  are filtered ⇔ the count / "Clear all" reflect it.
- **16 – `first` is clamped but never aligned / written back.** `table-page.ts:9-13` `clampFirst` does not align to a
  page start (stored `first: 5`, `rows: 10` shows rows 6–15 as page 1); `table-data.ts:91-95` keeps `state.first` at
  the old value after the data shrinks. Fix: align with `Math.floor(first / rows) * rows` in `clampFirst`; base
  `setPage` / sort / filter state changes on the clamped `first()`. No effect that writes back. Test in
  `table-paging-state.spec.ts`: page 5 → value shrinks to 15 rows → next page click emits a state with `first: 10`
  (not 50).

## Step 2 – Selection lookups (findings 8, 9) – should fix

- `projects/ui/private/selection.ts:11` (`isSelected`) and `toggleValue` are linear per call with `fxEquals`.
  Callers: `table/table-selection.ts:50-52` (`allState`, O(rows × selected)), `:83-92` (`toggleAll`),
  `private/listbox/build-entries.ts:35`, `multiselect/multiselect.ts`, `multiselect/multiselect.utils.ts:10-14`
  (`orderByOptions` runs `findIndex` inside the sort comparator).
- Fix, smallest form: a helper in `private/selection.ts` that builds a lookup once –
  `selectedLookup(values, dataKey)` returning `(v) => boolean`: a `Set` of keys (`getPath(v, dataKey)` with
  `dataKey`, the value itself for primitives) plus a reference `Set`; only on a miss fall back to the linear
  `fxEquals` for objects without `dataKey` (keeps today's deep-equality semantics). Use it in `allState`,
  `toggleAll`, `buildEntries`. `orderByOptions`: compute each value's rank once (`map` → `sort` → `map`) with a
  `Map` from key to option index.
- Test: existing selection / multiselect specs must pass; add one for `orderByOptions` with `dataKey` if none exists.

## Step 3 – Locale, datepicker, required (findings 10, 11, 12, 13) – should fix

- **10 – invalid locale crashes.** `provideFxUi({ locale: 'de_DE' })` throws `RangeError` in
  `datepicker/calendar.ts:86`, `calendar-day-grid.ts:29,51-52`, `calendar-model.ts:86-87`, `src/lib/option.ts:88,98`,
  `private/tree.ts:20,57`; only `date-pattern.ts:70-75` and `week-start.ts` catch it. Fix: in `provideFxUi`
  (`src/lib/config.ts`) validate once with `Intl.getCanonicalLocales` in a try; on failure use `undefined` and
  `fxDevWarn`. Then remove the two local try/catch fallbacks. Test in `config` spec: an invalid locale yields
  `locale: undefined`.
- **11 – `aria-required` ignores `Validators.required`.** `datepicker/datepicker.html:11` and
  `radio/radio-group.ts:25` bind `required()`; select etc. use `isRequired()` (`src/lib/form-control.ts:67`). Fix:
  bind `isRequired()`. Test: datepicker with `formControlName` + `Validators.required` has `aria-required="true"`.
- **12 – locale formats with literal prefix/suffix reject edits.** `datepicker/date-format.ts:35` rejects letters
  and text not ending in a digit; `hu-HU` shows `"2024. 03. 15."`, `bg-BG` `"15.03.2024 г."`. Fix: in `parseDate`
  strip the pattern's leading/trailing literal tokens (trimmed) when present, then run the existing checks. Test:
  `hu-HU` `"2024. 03. 16."` parses.
- **13 – DST gap judged in the year 2000.** `date-format.ts:65-66` builds the date in 2000 and then sets the year;
  `"26.03.2024 02:30"` (valid) is rejected in Europe/Berlin because 26.03.2000 02:30 was in the gap. Fix:
  `new Date(year, month - 1, day, hour, minute)`, and only for `year < 100` `setFullYear(year, month - 1, day)`.
  Test: only if the test runner can set `TZ` (check `date-helpers.spec.ts:90`); otherwise a code comment, no test.

## Step 4 – Schematic + CI (findings 17, 18, 19) – should fix

- **17 – duplicate import with an existing `import type`.** `schematics/primeng-migration/ts/imports.ts`
  (`mergeExisting` skips type-only declarations). `import type { FxTag } from '@flxgde/ui/tag'` + `TagModule` →
  a second `import { FxTag }` (TS2300). Fix: if a type-only import of that entry holds the name, remove its `type`
  keyword and do not add the name again. Test in `ts-migration.spec.ts`.
- **18 – any `v*` tag publishes, on any branch.** `.github/workflows/ci.yml`. **Decided (main session, simplest):**
  a CI check, no GitHub ruleset. In the build job on tag refs: checkout with `fetch-depth: 0`, then
  `git merge-base --is-ancestor "$GITHUB_SHA" origin/main` (fail otherwise). Keep it one step.
- **19 – mistyped `--path` succeeds silently.** `schematics/primeng-migration/index.ts`: 0 files scanned and the
  path does not exist → throw `SchematicsException('"<path>" does not exist')`. Test in `index.spec.ts`.

## Step 5 – Popover focus, range slider (findings 1, 2) – must fix

- **1 – outside click steals focus.** `projects/ui/popover/popover.ts:100` focuses the trigger on every close,
  including the outside click (`:119`, CDK fires on `click`, after `mousedown` focused the clicked input).
  `FxDropdown` skips refocus on `'outside'`. Fix: `close(restoreFocus = true)`, the outside handler calls
  `close(false)`. Test: open popover, focus an outside input, dispatch the outside click → the input keeps focus.
- **2 – range thumbs on the same value only move one way.** `slider/slider.ts:151-153` picks the thumb from the DOM
  (thumb 1 is on top), `limitThumb` (`:183`) then blocks moving left at `[100,100]`. Fix: on pointerdown on a thumb
  with `values[0] === values[1]`, pick the thumb on the first move (`raw < values[0] ? 0 : 1`). Test: `[50,50]`,
  pointerdown on the thumb, move left → `[40,50]`; move right → `[50,60]`. Watch the 150-line limit of `slider.ts`
  (191 lines incl. comments – check what lint counts).

## Step 6 – Table `stateKey` change (finding 6) – must fix

- `table/table-source.ts:98-102` writes on every state or key change; `:105-119` reads the stored state only in
  `ngOnInit`. Changing `stateKey` (e.g. `'orders-' + customerId()` on a reused route) writes the old state over
  the new key. Fix: remember the last key in the write effect; when it changes, read `readTableState(storage, key)`
  and `state.set` it (untracked, also `rows`) instead of writing. Test in `table-state-storage.spec.ts`: two stored
  states, switch the key → the table shows the second one and the second stored state is unchanged.

## Step 7 – Schematic TODOs, Sass `@use`, CI artifact (findings 3, 4, 5) – must fix

- **3 – TODOs in inline templates block the next run.** `schematics/primeng-migration/template/todo-comment.ts:10-17`
  escapes the site quote with a backslash; on the next run `ts/inline-templates.ts:51` sees raw ≠ cooked text and
  marks the template `migratable: false` ('escapes'). Fix: no backslashes – replace the site quote in the TODO text
  with another quote character (`'` for `` ` `` and `"` sites, `"` for `'` sites) and `${` with `$ {`. Test: add an
  inline-template component that gets a quoted TODO to the golden sample app, and assert that running the schematic
  on `sample-app.migrated` changes nothing (idempotence).
- **4 – theme import lands before `@use`.** `theme/stylesheet.ts:98` only matches `@charset`/`@use` at byte 0 with no
  comment or blank line between, and no `@forward`. `// Global styles\n@use 'sass:math';` → import before `@use` →
  Sass error. Fix: insert after the last top-level `@charset`/`@use`/`@forward` statement of the leading block,
  skipping comments and blank lines; position 0 if there is none. Test in `theme-migration.spec.ts` with a leading
  comment and with `@forward`.
- **5 – CI artifact drops `.npmignore`.** `.github/workflows/ci.yml:26-29`: `actions/upload-artifact` excludes hidden
  files by default, so the published package has ~44 extra nested `package.json`. Fix:
  `include-hidden-files: true`. No test; mention in the commit that the next release fixes the tarball.

## Docs

- ROADMAP and `owner-questions.md` are edited by the main session only. Put findings ("not reproducible", deviations)
  into "Open questions" below.

## Open questions

- Step 6, finding 6: a new `stateKey` without a stored state keeps the current state (and stores it under the new key)
  instead of resetting – simplest and needs no default state; reset it yourself if the key switch means another dataset.
- Step 1, finding 16: the write-back half is not reproducible. The paginator already emits from the clamped `first()`,
  and sort / filter reset to page 0, so a stale `state.first` (40 after shrinking) never reaches an emitted state. Only
  the alignment (`first: 5`, `rows: 10`) was a real bug; fixed in `clampFirst`, the test covers it.
- Step 1, finding 7: no timing test (as planned); the existing sort / filter / paging specs pass unchanged.
- Step 1, finding 15: the count now runs over `filterable()` (same set as the pipeline); `panelColumns` still lists only
  columns with a `filter` control in the panel.
- Step 3 (findings 10–13): all four reproduced with a failing test first. Deviations: `provideFxUi` cannot import
  `fxDevWarn` (`@flxgde/ui/private` imports `@flxgde/ui`, circular), so it warns with `isDevMode()` + `console.warn`
  itself. Both local fallbacks (`date-pattern.ts`, `week-start.ts`) were removed. A direct `FX_CONFIG` provider skips the
  check (documented on the token). Review remarks not fixed: a digit inside a literal affix of a custom `dateFormat`
  is stripped too (constructed case only); years 0–99 keep their pre-existing 19xx leap-year check; the radio group
  `aria-required` fix has no own test. Finding 13 test sets `TZ=Europe/Berlin` at runtime (works in the Node test runner).
  Finding 11: `radio-group.ts` fixed as well as the datepicker.
- Step 4, finding 17: reproduced (test fails without the fix). Logic lives in the new `ts/type-only-imports.ts`
  (`imports.ts` hit the 150-line limit). A type-only use of the name keeps `import type`; a value use removes the
  `type` keyword of that declaration and marks the other names inline (`type FxTagVariant`, review fix for
  `verbatimModuleSyntax`). Inline `type FxTag` specifiers in a value import are not handled.
- Step 4, finding 18: not testable locally. One step "Tag must be on main" in the `build` job, only on `v*` tag refs:
  `git fetch --unshallow --no-tags origin main` + `merge-base --is-ancestor` against `FETCH_HEAD` (added in the review
  fix; the first commit lacked it). Checked on the next real tag only. `publish` and `docs` need `build`, so a tag off main publishes nothing.
- Step 4, finding 19: "does not exist" is thrown when 0 files were found and the path has no file or directory
  content; an existing but empty directory throws too (the virtual tree has no empty directories).
- Step 5: both findings reproduced with a failing test first. Slider: the 150-line limit forced the thumb choice into `slider.math.ts` (`dragStartThumb`, `undecidedThumb`, `UNDECIDED`). A press on a shared-value thumb focuses the pressed thumb; the dragged one is chosen on the first move.
- Step 5 review fixes: an undecided drag is decided on the snapped value (a first move within one step picked the
  wrong thumb and blocked the other direction – also seen in the browser check) and focus follows the picked thumb.
  An outside click on a non-focusable area leaves focus on `body` (same as `FxDropdown`).
- Step 7, findings 3 and 4: both reproduced with a failing test first. Finding 3: the golden idempotence run did not
  fail (nothing left to migrate), so the test appends a `<p-tag>` to a migrated template with a quoted TODO and expects
  the second run to migrate it (it was skipped as 'escapes'). The sample app also got an `app-quoted` component, golden
  files and report regenerated. Backslashes in a TODO text are replaced by `/` as well (not in the plan). Finding 4: the
  leading-block scan lives in the new `theme/leading-rules.ts` (`stylesheet.ts` would exceed 150 lines). Finding 5: no
  test; the next release (after merging) fixes the tarball.
- Step 7 review fixes: `afterLeadingRules` is one regex now (handles `;` / `(` inside strings and keeps a trailing
  `//` comment on its rule); `escapeTodo` also breaks `--->`. The golden idempotence test cannot catch finding 3 (an
  `escapes` template is skipped either way); `template-migration.spec.ts` covers it.
