# Slider + Timeline: implementation plan

Status: planned (2026-11-27, owner request). Last two deferred M7 controls, 1 use each in the app (no detailed app
scan – build the PrimeNG core). Written for `milestone-implementer`, one step per run; "How to work" of
`docs/plans/M3.md` and the new-component checklist of `docs/CONVENTIONS.md` apply. Runs in a worktree in parallel
with `docs/plans/theme-designer-optional-tokens.md` (theme designer page + scripts) – don't touch those files.

Check the PrimeNG APIs first: https://primeng.dev/llms/components/slider.md and
https://primeng.dev/llms/components/timeline.md. Map 1:1 where it fits, signals only, past-tense outputs without
`on` (repo convention), "not built" list in MIGRATION.

## Step 1 – `@flxg/ui/slider`

- `fx-slider` on `FxFormControl` (value accessor + signal forms like the other controls, see
  `projects/ui/src/lib/form-control.ts`): `min` (0), `max` (100), `step` (1), `range` (value `[from, to]`),
  `orientation` (`horizontal` | `vertical`), `disabled`, output `slideEnd` → name it per convention (e.g.
  `(slid)`? – pick a clear past-tense name, report it).
- **A11y / keyboard (WAI-ARIA APG slider / multi-thumb slider):** each thumb is an element with `role="slider"`,
  `aria-valuemin/max/now`, `aria-orientation`, `aria-label`/`aria-labelledby` passthrough (range: two thumbs, labels
  "Minimum" / "Maximum" from `FxConfig.labels`, add the labels); Arrow keys ±step, PageUp/Down ±10·step, Home/End
  min/max; range thumbs cannot cross. RTL: horizontal arrows follow the visual direction.
- **Pointer:** click on the track jumps the nearest thumb, drag with pointer events + `setPointerCapture`; no CDK
  drag-drop. Value snaps to `step`; float precision via the step's decimals.
- **Look:** track `--fx-bg-emphasis`, filled part `--fx-primary`, thumb a circle with the focus ring; invalid state
  via `aria-invalid` like other controls; motion tokens for the thumb on keyboard jumps only.
- Showcase page (basic, range, step, vertical, disabled, forms integration incl. required), API tab, MIGRATION row,
  tests: keyboard changes value, range thumbs don't cross, value accessor writes/reads, `aria-valuenow` follows.

## Step 2 – `@flxg/ui/timeline`

- `fx-timeline` with `[value]` (events array), `align` (`left` | `right` | `alternate` | `top` | `bottom`),
  `layout` (`vertical` | `horizontal`); templates `fxTimelineContent`, `fxTimelineOpposite`, `fxTimelineMarker`
  (context `$implicit` = event, `index`), bundle `FX_TIMELINE` + `FxTimelineModule`.
- Semantics: an `<ol>` list of events (no ARIA roles beyond the list); markers decorative (`aria-hidden`).
- CSS variables for the connector and marker (`--fx-timeline-line`, `--fx-timeline-marker-size`), default
  `--fx-border-strong` like the org chart.
- Showcase page (basic, alignments, opposite content, custom markers, horizontal), API tab, MIGRATION row, tests:
  renders one item per event with content/opposite templates, alternate puts opposite content on the other side
  (check via order/attributes, not CSS classes).

## Open questions

- Timeline (step 2, decided by the implementer, not visually checked in a browser):
  - `align` keeps PrimeNG's names but both sets work in both layouts (`left` = `top`: line first, content after it;
    `right` = `bottom`; `alternate` switches per event, first event content after the line). Is that overlap OK or
    should each layout accept only its own names?
  - Without an opposite template (and not `alternate`) no opposite column is rendered, so the line sits at the edge
    (like PrimeNG); with one, the line is centered.
  - Alternate side is exposed as `data-content-side="start|end"` on each `<li>` (used by the test; neutral for styling).
  - Event context type is loosely typed (`$implicit: any`, one eslint-disable) so `let-event` works in strict templates.
  - Default marker is a primary-colored ring, not PrimeNG's filled dot.
