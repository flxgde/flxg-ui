# Review fixes (full-project review 2026-11-29): implementation plan

Status: step 1 done (418a1e7, e8e8fe3 – dialog Escape via `OverlayKeyboardDispatcher.remove`), step 2 open. Written for `milestone-implementer`, one step per run. "How to work" of `docs/plans/M3.md`
applies (steps in order, one commit per step, only the listed tests, each test must fail without its fix, stop
and report instead of guessing).

Source: full code review + browser review of 2026-11-29. Owner decision (2026-11-29): fix B1–B5 and the test
findings (B10) first. Clean-code refactorings (shared `FxDropdownTrigger`, helpers, naming rules) and the public-API
cut (C1) are separate follow-ups, **not part of this plan** – do not refactor beyond what a fix needs.

## Step 1 – Library bugs (B1, B2, B4, B5)

### B1 – MultiSelect cannot be named

- `projects/ui/multiselect/multiselect.html:1-10`: the trigger is a `div role="combobox"`, `<label for>` does not
  name it. `FxDropdownControl` (`projects/ui/listbox/dropdown-control.ts`) has no `aria-labelledby`.
- Add `readonly ariaLabelledby = input<string>(undefined, { alias: 'aria-labelledby' })` to `FxDropdownControl`
  (same shape as `projects/ui/tree-select/tree-select.ts:120`) and bind `[attr.aria-labelledby]="ariaLabelledby() ||
null"` on the trigger of **both** Select and MultiSelect. If the host element would also get the attribute
  (input alias on the host), make sure it is not duplicated on the host (see how `tree-select` / `slider` handle
  it, `slider.ts:55` sets `'[attr.aria-labelledby]': 'null'` on the host).
- Fix the JSDoc of `inputId`: `<label for>` works for Select (check its template: is the trigger a `button`?) but
  not for MultiSelect; say so, point to `aria-labelledby`.
- Showcase: the MultiSelect demos that have a visible label use `aria-labelledby`; add the API row(s); llms docs
  are generated – check whether they need a regeneration step (see `docs/plans/llms-docs.md`).
- Test (multiselect spec): `aria-labelledby="x"` on `fx-multiselect` → the combobox has the accessible name of
  element `#x` (assert the attribute on `[role=combobox]`).

### B2 – A leaving popover / dialog swallows Escape

- CDK sends overlay keydown events only to the topmost attached overlay **with subscribers**. While the leave
  animation runs the overlay stays attached, so its subscription catches the next Escape (e.g. of a dialog below).
  `FxDropdown` (`projects/ui/listbox/dropdown.ts:50-84`) already fixes this: subscriptions are stored and
  unsubscribed in `close()` before the leave starts. Apply the same pattern:
- `projects/ui/popover/popover.ts:108-116`: store the `keydownEvents()` and `outsidePointerEvents()`
  subscriptions, unsubscribe in `close()` before `fxLeaveOverlay`. Copy the explanatory comment from `dropdown.ts`.
- `projects/ui/dialog/template-dialog.ts:100-104`: the `ref.keydownEvents` subscription must end when the leave
  starts (inside the `fxAnimateDialogLeave` callback or wherever the dialog counts as closed). Check
  `dialog-leave.ts` for the exact moment; do not change the leave timing.
- Test (popover spec): popover opened inside a `fx-dialog`; Escape closes the popover; a second Escape **during**
  the popover's leave closes the dialog. If the leave animation is not observable in jsdom/Vitest (no animations),
  assert instead that the popover overlay has no keydown subscribers after `close()` – pick whatever the existing
  dropdown test for the same bug does (search `dropdown`/`select` specs for "Escape" + "leave") and mirror it.

### B4 – Tooltip text does not update while visible

- `projects/ui/tooltip/tooltip.ts:114`: `ref.setInput('text', this.text())` only on attach. Keep the
  `ComponentRef` and push changes with an `effect` (`text()` → `setInput`) while attached; clear the reference on
  detach. Empty text while visible → hide (same rule as `attach()`, which refuses empty text).
- Test: show tooltip, change the bound text → the visible tooltip shows the new text.

### B5 – Global `document` instead of injected `DOCUMENT`

- Replace global `document` with `inject(DOCUMENT)` (from `@angular/core`; check how `tooltip.ts` /
  `table/table-editable-cell.ts` import it and use the same) in:
  - `projects/ui/dialog/dialog-leave.ts:17,31` (plain function: pass the document in, or inject it via the
    injector the caller already has),
  - `projects/ui/toast/toast-container.ts:49-50,58`,
  - `projects/ui/organization-chart/organization-chart-node.ts:94`,
  - `projects/ui/message/message-focus.ts:16-25` (plain function: add a `document` parameter).
- No new test (behavior unchanged); existing tests must pass. Grep `projects/ui` for further bare `document.` /
  `window.` uses outside `inject(DOCUMENT)` and list them in the report (fix only the ones above, report the rest).

Docs: ROADMAP is edited by the main session; MIGRATION only if an API row changes (B1: `aria-labelledby`).

## Step 2 – Showcase copy (B3) + test hygiene (B10)

### B3 – Copy button without error handling

- `projects/showcase/src/app/shared/demo.ts:124-129`: wrap the copy in try/catch, fall back like
  `shared/page-markdown.ts` (no `navigator.clipboard` → `copyViaSelection`), announce failure/success via
  `LiveAnnouncer` like `page-markdown.ts`, keep the timer in a field, clear it before re-setting and on destroy.
- Do **not** extract a shared helper now (that is clean-code follow-up C8) – unless `copyViaSelection` can simply
  be exported from `page-markdown.ts` and imported; then do that instead of duplicating it (one function, moved to
  its own file under `shared/` if CONVENTIONS requires it).

### B10 – Tests against TESTING.md

- `projects/ui/meter-group/meter-group.spec.ts:26` asserts inline `style.width` → replace with a behavior
  assertion (e.g. the ARIA value / label of the meter) or delete if the behavior is covered elsewhere.
- `projects/ui/table/table-selection.spec.ts:91` queries `.inner` → query by role/attribute instead.
- Add missing behavior tests:
  - `projects/ui/toggle`: `role="switch"` with `aria-checked` following the value; click/Space toggles.
  - `projects/ui/scrolling/keep-index-in-view.ts`: the decision logic (when it scrolls, when not) – pure function
    test if the logic is pure, otherwise one test through a component that uses it.

### B5 leftovers (found in step 1)

- Replace global `document` / `window` with the injected `DOCUMENT` (`doc.defaultView` for `getSelection()`):
  `menu/context-menu-trigger.ts:43`, `stepper/step-panel.ts:72`, `table/table-interactive.ts:41`,
  `tree-table/tree-table-selection.ts:43`. Rename local variables/parameters that shadow the global `document`
  (`dialog/dialog-focus.ts`, `message/message-focus.ts`) to `doc`. No new tests.

## Open questions

(Implementer: add questions here instead of guessing.)
