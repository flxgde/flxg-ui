# Filter panel + tooltip fixes

Three open TODOs from `docs/ROADMAP.md` → "Open TODOs" (browser checks of 2026-11-26). One step, one commit
(`fix(table,tooltip): ...`). Few behavior tests (docs/TESTING.md), no CSS class assertions.

## Step 1

### 1a. Filter panel: Escape after "Clear all"

Cause: "Clear all" (`table-filter-panel.html`, footer) disables itself (`[disabled]="!table.activeFilterCount()"`)
after the click, the browser drops focus to `<body>`, so `(keydown.escape)` on the panel host never fires.

Fix in `FxTableFilterPanel`:

- Add `protected clearAll()`: calls `this.table.clearFilters()`, then moves focus to the first focusable control
  in `body()` (same selector as in the constructor – extract a private `focusFirst()` and reuse it in
  `afterNextRender`).
- The template calls `clearAll()` instead of `table.clearFilters()`.

Test (`table-filter-panel.spec.ts`): set a filter, click "Clear all", assert `document.activeElement` is inside the
panel, dispatch Escape on the active element, assert the panel is closed.

### 1b. Lazy table: text filter popover does not focus its input

Observed in the table page's Lazy demo (`projects/showcase/src/app/pages/table/examples/lazy.example.ts`): opening
the header filter popover of "Name" leaves focus on the trigger; the client-side Filters demo focuses the input.
`FxPopover.open()` (`projects/ui/popover/popover.ts`) focuses the first `FOCUSABLE` in `afterNextRender`.

Find the cause first (do not guess): reproduce with a test (`table-lazy.spec.ts`: lazy table with a `filter: 'text'`
column, click the filter button, `await fixture.whenStable()`, expect the input focused) and, if the Chrome
extension is connected, in the showcase. Candidates: something steals focus back to the trigger afterwards (e.g. a
re-render of the header cell / `fx-table-column-filter` destroyed and recreated because the lazy table re-renders
headers while `loading` toggles or `stateStorage` restores), or `afterNextRender` runs before the portal content
exists. Fix at the cause; if it is the popover, keep the fix inside `FxPopover`. Write the found cause in the
commit message and in this plan under "Result".

### 1c. Tooltip: pending show timer survives `tooltipDisabled`

Cause: `FxTooltip.show()` checks `disabled()` only when the timer starts; `attach()` runs after the delay even if
`tooltipDisabled` became true in between. A visible tooltip also stays when it becomes disabled.

Fix in `projects/ui/tooltip/tooltip.ts`:

- `attach()` returns early when `this.disabled() || !this.text()`.
- An `effect` on `disabled()`: when true, `hide()` (clears the timer and hides a visible tooltip).

Test (`tooltip.spec.ts`, fake timers as in the existing tests): `mouseenter`, set `tooltipDisabled` to true before
the delay ends, advance timers, expect no tooltip in the overlay container.

### Done

- `npm run lint`, `npm test`, `npm run build` pass.
- Tick the two TODOs (filter panel, tooltip) in `docs/ROADMAP.md` is done by the main session – do not edit
  ROADMAP.md.

## Result

1b: **not reproducible, no cause found.** Tested 2026-11-26 in the showcase Lazy demo (dev server :4200) with a
real mouse click, a scripted click while `loading` was true (first 400 ms), after typing a filter + Escape + reopen,
and with a filter restored from `stateStorage` after reload: in every case focus moved to the "Filter Name" input
within the first frame and stayed there (sampled every 50-60 ms for 0.5 s); the funnel button stayed connected
(no header re-render). The new test in `table-lazy.spec.ts` (lazy table, text filter, open popover, input focused)
also passes without any code change. No popover/table fix was made; the test stays as a regression guard. The
earlier observation was probably an artefact of the earlier browser check (e.g. a click while a tooltip or a
previous popover still held focus). Reopen if the owner sees it again, with exact steps.

Review fixes: the "Clear all" test now asserts that focus leaves the disabled button for a control in the panel
(jsdom does not blur a focused element that becomes disabled, so Escape itself is not testable there); a second
tooltip test covers the `disabled` effect (visible tooltip hides). Both tests fail without their fix. The browser
check confirmed 1a and 1c with real input. It also reported focus on `<body>` after Escape in the lazy filter
popover; the main session could not reproduce that (real click + real Escape: focus back on "Filter Name"), so it
is treated like 1b.
