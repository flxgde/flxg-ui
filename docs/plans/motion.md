# Motion – transitions for all components: implementation plan

Status: decided (2026-11-26), steps 1–6 implemented, in review. Written for an implementing agent (`milestone-implementer`, one step per
run). Read `CLAUDE.md`, `docs/CONVENTIONS.md`, `docs/TESTING.md`, `docs/ARCHITECTURE.md` and "How to work" in
`docs/plans/M3.md` (applies unchanged).

## Goal (owner request 2026-11-26)

"Short but noticeable" transitions in **all** components so the UI feels fluid. Today: `--fx-transition` (150 ms
ease, 0 ms with `prefers-reduced-motion`) exists; about 20 entry points have some `transition-*` class, mostly
hover/focus colors; overlays fade/slide **in** via Tailwind `starting:` (`@starting-style`); nothing animates **out**
(toast exit is an open TODO); expand/collapse (panel, table row expansion), tab/step switches, chip/tag removal,
checkbox/radio/toggle state changes are instant or inconsistent.

## Decisions (owner-reviewed 2026-11-26)

- **Motion tokens in theme.css** (replace the single `--fx-transition`, keep it as an alias for compatibility):
  `--fx-duration-fast: 100ms` (hover, color, focus ring), `--fx-duration: 150ms` (state changes: check, toggle,
  tab indicator), `--fx-duration-slow: 220ms` (enter/leave of overlays, expand/collapse), `--fx-ease-out:
cubic-bezier(0.2, 0, 0, 1)` (enter), `--fx-ease-in: cubic-bezier(0.4, 0, 1, 1)` (leave), `--fx-ease:
cubic-bezier(0.2, 0, 0.2, 1)` (state). All durations become `0ms` under `prefers-reduced-motion: reduce` (one
  media block). Tailwind mapping for `duration-fx`, `duration-fx-fast`, `duration-fx-slow`, `ease-fx-*` so
  components use classes, not inline values. "Short but noticeable" = never longer than 220 ms.
- **Only `opacity`, `transform` (`translate`/`scale`), colors, `box-shadow` and `grid-template-rows`** are animated –
  no `height: auto` tricks, no layout-thrashing properties. Expand/collapse uses the `grid-template-rows: 0fr → 1fr`
  pattern (supported in all evergreen browsers) with `overflow: hidden` on the inner element.
- **Enter:** keep `@starting-style` (`starting:` variant) – already used, no JS.
- **Leave:** use Angular's built-in **`animate.leave`** (Angular ≥ 20.2, no `@angular/animations` package) for
  elements removed by `@if` / `@for` inside our templates (toast, chip/tag removal, message close, tab/step panel
  content if it is destroyed, table row expansion detail). **Verify first** in
  `node_modules/@angular/core` that `animate.leave` is stable (not developer preview) in the installed 21.x and works
  zoneless; if it is not stable, stop and report (fallback: a small `leave()` helper that adds a class, waits for
  `transitionend` with a timeout, then removes – listed as open question). Overlays attached through the CDK
  (`cdk/dialog`, `cdk/overlay`, `cdk/menu`) close by disposing the overlay: their leave animation needs a delayed
  dispose – implement once in the shared places (`FxDropdown.close`, `FxTemplateDialog`, `FxDialog` / `FxConfirm`
  refs, tooltip, popover, menu) by adding a `data-leaving` attribute, waiting for `transitionend` (timeout =
  `--fx-duration-slow` + 50 ms, immediate when the duration is 0), then disposing. Focus restore must not wait for
  the animation (keyboard users) – check the CDK order.
- **No animation for value changes that the user did not trigger** (e.g. `[(value)]` set from outside, initial
  render): use `starting:` only for elements that appear after the first render, and suppress transitions on first
  paint where a class would otherwise animate (e.g. tab indicator) – a `data-ready` attribute set after the first
  render, transitions only under `[data-ready]`.
- **Reduced motion:** durations 0 via tokens; additionally no `translate`/`scale` under `motion-reduce` (fade only) –
  implemented in step 3 together with the translate-based enter/leave.
- **No tests for visuals** (TESTING.md). One behaviour test per shared leave helper: the element/overlay is removed
  after the leave (with 0 ms durations in jsdom), focus is restored immediately.

## Inventory (what animates, per component)

| Group    | Component                                                       | Enter / leave                                                                                                                                                        | State transitions                                                                          |
| -------- | --------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Overlays | dialog, confirm, inline dialog, drawer                          | fade + scale 0.98→1 (dialog), slide from edge (drawer), backdrop fade; **leave mirrored**                                                                            | –                                                                                          |
| Overlays | select / multiselect / datepicker popup, popover, menu, tooltip | fade + 4 px slide from the anchor side; leave mirrored                                                                                                               | option hover/active background                                                             |
| Overlays | toast                                                           | slide in from the corner + fade; **leave: fade + slide out, then the stack moves up** (FLIP not needed – list items animate `grid-template-rows` of the removed one) | life progress bar (owner decision: yes, see below)                                         |
| Form     | button                                                          | –                                                                                                                                                                    | bg/border/color, active `scale(0.98)`, loading spinner fade                                |
| Form     | checkbox, radio                                                 | –                                                                                                                                                                    | check mark draw/scale, background color                                                    |
| Form     | toggle                                                          | –                                                                                                                                                                    | knob `translate`, track color                                                              |
| Form     | input, select trigger, field                                    | –                                                                                                                                                                    | border color, focus ring fade-in, float label move (exists – align to tokens)              |
| Form     | select-button, listbox                                          | –                                                                                                                                                                    | selected background color                                                                  |
| Display  | tag, chip, badge                                                | chip removal: fade + scale out (leave)                                                                                                                               | –                                                                                          |
| Display  | message                                                         | close: fade + collapse (leave)                                                                                                                                       | –                                                                                          |
| Display  | skeleton, spinner, progressbar                                  | existing animations – align durations; progressbar width already transitions                                                                                         | –                                                                                          |
| Layout   | panel                                                           | –                                                                                                                                                                    | expand/collapse (grid rows), chevron rotate                                                |
| Layout   | tabs                                                            | panel content fade-in on switch                                                                                                                                      | active indicator: color/underline fade only (owner decision)                               |
| Layout   | stepper                                                         | panel content fade-in                                                                                                                                                | badge/connector color                                                                      |
| Layout   | breadcrumb, divider, card                                       | –                                                                                                                                                                    | link color only                                                                            |
| Data     | table                                                           | row expansion: expand/collapse (grid rows) + leave                                                                                                                   | sort icon rotate, row hover/selected bg, filter popover = overlay rules, paginator buttons |
| Other    | block-ui                                                        | mask fade in/out (leave)                                                                                                                                             | –                                                                                          |

## Steps (one commit each; lint, test, build green; browser check on the touched pages, also with reduced motion if

the tools allow emulation – otherwise say so)

1. **Tokens + Tailwind mapping + reduced motion**, replace hard-coded `duration-150/200/300` in the library with the
   token classes (no visual change besides consistent timing). ARCHITECTURE: "Motion" section.
2. **Leave infrastructure:** verify `animate.leave`; shared overlay leave (delayed dispose) in `FxDropdown`,
   `FxTemplateDialog`, dialog/confirm, popover, tooltip, menu; tests as above.
3. **Overlays:** enter/leave for all overlay components (incl. toast stack and block-ui mask).
4. **Form controls:** state transitions (button, checkbox, radio, toggle, inputs, float label, select-button,
   listbox).
5. **Layout + display:** panel and table row expansion (grid rows), tabs/stepper content fade, chip/tag/message
   leave, sort icon rotate.
6. **Wrap-up:** ROADMAP ticks (Motion milestone + toast exit animation TODO), showcase note on the theming page
   ("Motion tokens"), theme designer gets the new tokens (kind `other`/duration – the token check will demand it),
   browser check of all pages with `showcase-reviewer` (focus on "nothing feels slow", no flicker on first render,
   overlays close cleanly, focus restore immediate).

## Owner decisions (2026-11-26)

- Tabs: color/underline fade only, no sliding indicator.
- Durations: 100 / 150 / 220 ms as planned.
- `animate.leave` is stable in the installed Angular 21.2 (`@publicApi 20.2` in `@angular/core/types`) – use it;
  no own fallback helper for `@if`/`@for` content.
- Toast: **yes, a thin life progress bar** at the bottom of each toast with `life > 0` (shrinks via `transform:
scaleX`, CSS animation with the toast's life as duration, mirrored in RTL). Hovering or focusing the toast **pauses**
  both the bar and the dismiss timer (the service timer becomes pausable: remaining time is kept and restarted on
  leave – only a partial help for WCAG 2.2.1; `life: 0` stays the way to avoid time limits). Under `prefers-reduced-motion` the bar is hidden; the timer still pauses on hover.
  Implement in step 3; one behaviour test: the toast is not dismissed while hovered and is after leaving + remaining
  time. Add the pause-on-hover to the toast showcase text and MIGRATION notes if PrimeNG differs.

## Parallel run

Runs in parallel with `docs/plans/docs-layout.md` in its own worktree/branch. Do not touch the showcase shell
(`app.ts`/`app.html`, `sc-sidebar`, `sc-page`, `sc-demo`, `sc-api`) or the theme designer layout; the theme designer
token list (step 6) is fine. Do not edit `docs/ROADMAP.md` / `docs/plans/owner-questions.md`; put new open questions
below.

## Open questions (fill in while implementing)

- Step 2 (answered, fixed): reopening during a leave is supported. State (`isOpen`, `visible`, `hidden`) changes at
  close start; only `closed` / `FxDialogRef.closed` resolve after the animation.
- Step 2: the CDK backdrop keeps its own 400 ms fade (CDK CSS); aligning it to the motion tokens belongs to step 3.
- Step 2 spike result: `animate.leave` on the root of the CDK menu template works (the CDK detaches the view, Angular
  keeps the node until the transition ended), so the `CdkMenuTrigger` monkey-patch was dropped.
- Step 3: "no translate/scale under motion-reduce, fade only" is **not** implemented separately: under
  `prefers-reduced-motion` all duration tokens are 0 ms, so nothing moves and nothing fades (enter/leave is instant).
  A fade-only variant would need a non-zero opacity duration under reduced motion, which contradicts the token
  decision. Decided (main session): instant is stricter than fade-only; owner can object.
- Step 3: toast leave uses a negative `-my-1` margin transition to cancel the stack `gap-2` while the item collapses
  (the 0fr row alone would leave an 8 px jump at the end).
- Step 3: MIGRATION.md toast row not touched (no PrimeNG difference verified; the row is a single very long line).
- Step 4: radio, toggle, input, select trigger and select-button already followed the tokens (step 1) and needed no
  change. Fixed: the float label's `ease-fx` was not prefixed (applied to the field instead of the label), and its
  `transition-all` is now an explicit list (`top`, `translate`, `font-size`, `color`). No `data-ready` was needed:
  nothing animates on first paint (transitions do not run for the first style resolution).
- Step 4 (accepted deviation): the focus ring of `fx-focus-ring` is an `outline` that appears instantly. Making it
  fade means a base `outline` + `transition` inside the utility, which would override the `transition-*` classes of
  every component that uses it. Inputs (box-shadow ring) do fade.
- Step 5: chips are removed by the parent, so the chip cannot animate itself. It carries the transition
  (`opacity`, `scale`); the consumer adds `animate.leave="opacity-0 scale-90"` in its `@for` (showcase example does).
  Tags have no removal. The message fades out (`fxLeave`, `closed` is emitted at the start, `hidden` after the fade);
  no collapse of the height (a 0fr wrapper would need a template change of the consumers' layout).
- Step 5: the sort icon has two arrows (no rotation), so the active arrow fades (opacity) instead of rotating.
- Step 5: table row expansion: the detail cell has no padding, a grid-rows wrapper (0fr → 1fr) holds the padded
  content. Leave: `animate.leave` on the detail `tr` (opacity + `[&>td>div]:grid-rows-[0fr]!`); `animate.leave` on a
  nested div inside a CDK-managed row was not honored. Expanded rows that are re-created (paging, sorting, initial
  `expandedRowKeys`) animate open as well (`starting:`).
- Step 5: tab/step panels fade in on switch; `afterNextRender` enables the transition so the initial panel does not
  animate on first paint.
- Step 5 fix: `FxMessage.closed` is emitted after the fade (consumers removing the message on `closed` do not cut the
  animation); focus moves to the next focusable element (else the previous one) before the fade, no `inert` on the
  in-flow message. The button spinner leaves by collapsing its width and gap (an `absolute` spinner jumped to the
  center). Initially expanded table rows do not animate (`starting:` is added after the first render).
