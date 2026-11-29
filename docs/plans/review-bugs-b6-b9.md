# Unverified review bugs B6, B7, B9 (full-project review 2026-11-29): implementation plan

Status: done (2026-11-29) – B6 not reproducible, B7 + B9 fixed (aec4d55, review fixes after it). Written for `milestone-implementer`, one run, one commit. "How to work" of `docs/plans/M3.md`
applies.

B8 (virtual-scroll item size `NaN`) is already fixed by `fxItemSizeAttribute` (clean-code step 3).

**Rule for every bug: prove it first.** Write the test that shows the bug and run it against the current code.

- Test fails → fix the code, the test passes now, keep it.
- Test passes (no bug) → do not change the code; keep the test only if it documents a non-obvious guarantee,
  otherwise drop it. Report "not reproducible" with the reason.

## B6 – Lazy table may load twice on init

- `projects/ui/table/table-source.ts:80-113`: the constructor `effect` emits `lazyLoad` with `lazyEvent()`;
  `ngOnInit` restores a stored state (`stateStorage` + `stateKey`) and sets `state` / `rows`. Suspicion: the effect
  first runs with the default state, then again with the restored one → two `lazyLoad` emissions, the first with the
  wrong page/sort/filter.
- Test: `fx-table` with `[lazy]="true"`, `stateStorage="session"`, `stateKey`, a stored state in `sessionStorage`
  (page 2 or a sort) before creating the component; count `(lazyLoad)` emissions after `whenStable()` and check the
  event of the first emission. Expected: exactly one emission, with the restored state. Also the case without a stored
  state: exactly one emission.
- Likely fix if it fails: restore the state before the first effect run (effects run after `ngOnInit` in the first
  change detection – check whether the issue exists at all), e.g. read the stored state in `ngOnInit` before anything
  reads `lazyEvent`, or gate the effect until init is done. Keep the fix small.

## B7 – Option list keeps the active index when the options change

- `projects/ui/listbox/option-list.ts:94` (`activeIndex` signal) and `:128` (`handleKeydown` → Enter selects
  `items()[activeIndex()]`). Suspicion: while the list is open the options change (async load, filter by the parent,
  `options` input replaced) → the index now points at a different option than the one that was highlighted.
- Test: `fx-listbox` (or `fx-select` open) with options `[A, B, C]`; ArrowDown to `B` (assert `aria-activedescendant`
  / the active option); replace the options with `[X, B, C]` reordered as `[C, B]` or insert one before `B`; press
  Enter → the selected value must be `B` (the highlighted option) or – if the highlighted option disappeared – nothing
  stale. Also check what `aria-activedescendant` points at after the change.
- Likely fix if it fails: keep the active item by identity (value / option key via `fxEquals` + `dataKey`) instead
  of by index; re-resolve the index from the item when `items()` changes (a `linkedSignal` on `items` with the
  previous active value, or `ListKeyManager.updateActiveItem` with the re-found item). If the item is gone, fall back
  to the current behavior of a fresh list (no active option or the first one – match `activateSelectedOrFirst`).
  Watch the 150-line limit of `option-list.ts` (it is at 149): move key/activation logic into its own file if needed.

## B9 – Slider divides by zero

- `projects/ui/slider/slider.math.ts:86-89` (`pointerRatio`): `rect.width` / `rect.height` of 0 (slider in a hidden
  container, `display: none`, a collapsed panel) → `NaN` (or `±Infinity` clamped) written as value.
- Test (pure, no DOM): `pointerRatio` with a `DOMRect` of width 0 / height 0 → must return a finite number. Then decide
  the fallback: a zero-size slider cannot be dragged, so the pointer handler should ignore the event (keep the value);
  test through the component that a pointerdown on a zero-size slider does not change the value, if that is simpler
  than the pure test.
- Likely fix: `pointerRatio` returns `null` for a zero size and the caller ignores it, or the caller checks the rect
  before calling. Keep `pointerRatio` pure.

## Docs

- ROADMAP is edited by the main session. Put findings ("not reproducible" etc.) into "Open questions" below.

## Open questions

- **B6 not reproducible.** The constructor effect first runs after `ngOnInit` (first change detection), so the
  stored state is already set. `table-lazy.spec.ts` already asserts exactly one `lazyLoad` emission, with the
  restored state ("restores a stored state before the first lazyLoad") and without stored state ("emits lazyLoad on
  init"). No code change, no new test.
- **B7 reproduced and fixed.** Test: `listbox.spec.ts` "keeps the highlighted option when the options change
  underneath it" (failed before: `aria-activedescendant` pointed at `A` after inserting an option before `B`, Enter
  would have selected `A`). Fix: `active-index.ts` (`indexOfActive`, match by `fxEquals` on `value`) plus an effect in
  `option-list.ts` (`trackActiveItem`) that re-resolves the active index when `items` change; a vanished option clears the highlight.
  `dataKey` is not known to the option list, so matching uses deep value equality only.
  `option-list.ts` is exactly at the lint limit (150 code lines) again; the logic lives in `active-index.ts`.
- **B9 reproduced and fixed.** Test: `slider.math.spec.ts` "pointerRatio has no ratio for a track without size"
  (returned `NaN` before). Fix: `pointerRatio` returns `null` for a zero-size track; `FxSlider` ignores pointerdown
  / pointermove then. Not tested through the component (jsdom/browser layout of a hidden slider is not worth a test).
- Main session (review of aec4d55): the B7 match now honours `dataKey` (the option list gets it from
  Listbox / Select / MultiSelect) and keeps the old position for duplicate values; Enter reads the key manager's
  active item. Filtering still activates the selected-or-first match (`setQuery` → `activateSelectedOrFirst`), so
  Select (single value, usually not in the filtered list) highlights the first match while MultiSelect / Listbox
  keep a selected one – unchanged behavior, not a B7 regression.
