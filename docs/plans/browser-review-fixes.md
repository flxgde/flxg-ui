# Browser review fixes (full showcase review 2026-11-29, batches A + B): implementation plan

Status: done (2026-11-30) – step 1 29ae6fd + 3b9170e, step 2 8be8d09 + 0c8fa64, toast focus (owner decision). Written for `milestone-implementer`, one step per run. "How to work" of `docs/plans/M3.md`
applies (steps in order, one commit per step, tests per TESTING.md – behavior, never CSS classes; CSS-only fixes get
no test but a browser check; stop and report instead of guessing).

Source: two `showcase-reviewer` runs (window 886×492, widths emulated in iframes). Every item below was observed in
the browser; the "likely cause" is from reading the code and must be confirmed before fixing.

## Step 1 – Library bugs

1. **Dropdown panel narrower than its trigger** (Select, MultiSelect, TreeSelect; seen on /forms and /tree-select).
   The CDK pane gets `minWidth` = trigger width (`listbox/dropdown.ts:48`) and is a flex container; the panel `div`
   inside (`select/select.html:66-69`, same in `multiselect.html`, `tree-select.html`) does not grow, so its
   background/border is only as wide as its content (e.g. 70 px in a 384 px pane). Fix: the panel fills the pane
   (e.g. `grow` / `w-full` on the panel element of the three dropdowns – check whether it belongs into
   `FX_OVERLAY_PANEL` (`src/lib/overlay.ts:58`) for every overlay or only into the dropdown panels; popover / menu
   panes have no min width, so filling is harmless there, but verify the menu and the datepicker popup do not change).
2. **Internal `z-index` leaks above the page** (selected / focused select-button segment and the sticky table header
   paint over the showcase's sticky top bar `z-10`). Components that use `z-*` only to order their own children must
   create their own stacking context (`isolate` on the host or on the positioned wrapper):
   `select-button/select-button.ts:26,29`, `field/field.styles.ts:18` (input group), `table/table.html:24` (sticky
   `thead` – the CDK sticky cells use `z-index: 100`), `organization-chart/organization-chart.styles.ts:13`,
   `tree/tree.html:3` (sticky filter). `block-ui/block-ui.html:9` overlays its own region: give the region `isolate`
   too, so the mask does not cover page chrome. Do not use `isolate` where an element must escape (overlays live in
   the CDK container anyway). ARCHITECTURE: one sentence "components never leak a z-index: internal stacking uses
   `isolate`".
3. **CDK live announcer text is visible** (/toast: "Error. Saving failed." at the bottom of the page, takes 24 px).
   `.cdk-visually-hidden` has no CSS: the library never imports the CDK a11y styles. Fix in `projects/ui/styles/theme.css`
   (shipped to consumers): add the `.cdk-visually-hidden` rule (copy it from `node_modules/@angular/cdk/a11y-prebuilt.css`
   or `@import` that file if `theme.css` already imports CDK CSS the same way – check how overlay CSS reaches the page
   and do it the same way). Mention it in the getting-started/theming docs only if consumers must do something.
4. **MultiSelect `selectionLimit` can be exceeded** by fast keys (ArrowDown Space ×3 in one burst selected 3 of 2).
   `multiselect.ts:93` `select()` toggles without checking the limit; the limit only works through the rendered
   `disabled` state of the items, and the key manager's item can be a stale (not yet disabled) one. Fix: `select()`
   ignores adding a value while `disableUnselected()` is true (removing stays allowed). Test: with
   `selectionLimit=2`, call the select path three times without change detection in between (e.g. three Space key
   events dispatched synchronously) → value has 2 entries.
5. **DatePicker time fields: typed minutes are lost on ArrowUp** (type `35`, ArrowUp → `01` instead of `36`).
   `datepicker/calendar-time.ts` `step()` counts from the model value; the typed text is only committed on `change`.
   Fix: `step()` starts from the field's current text when it parses as a number (clamped like `set()`), else from
   the model value. Test: type `35` into the minute field (set `value` + `input` event, no `change`), ArrowUp →
   emitted minute 36.
6. **Table filter panel does not scroll with the mouse wheel** (/table "Filter panel": the body holding Name, Team,
   Country, Active – wheel does nothing, the content is reachable only by Tab/scrollbar).
   `table/table-filter-panel.html` / `.styles.ts`: find why (e.g. a flex child without `min-h-0`, the scroll container
   not actually overflowing while an ancestor clips, or `overscroll`/`pointer-events` on the panel). Browser check
   only; no test.
7. **Cell editor shifts the table layout** (/table "Cell editing", both modes: column widths change by ~67 px, the
   edited row grows ~19 px). `table/table.html` ~159-181 / `table-editable-cell.ts`: the editor (input / select)
   is wider and taller than the cell text. Fix: the editor must not change the cell's intrinsic size – e.g. the editor
   fills the existing cell box (`w-full`, compact size matching the row height, negative margin equal to the cell
   padding) instead of adding its own width. Accept a 1–2 px difference; report what remains. Browser check only.
8. **Drawer: a click right after Escape is swallowed** (~200 ms, opening another drawer after closing one by Escape
   did nothing). Probably the leaving backdrop/pane still catches the pointer. Fix: a leaving overlay
   (`data-leaving`, see `src/lib/leave.ts`) gets `pointer-events: none` on pane and backdrop – check `fxLeaveOverlay`
   and the dialog leave; apply once centrally if possible. Test if feasible (click on an element under the leaving
   backdrop reaches it), else browser check.
9. **`aria-required` on Select / MultiSelect / TreeSelect** comboboxes when `required` (form `Validators.required` or
   the `required` attribute – check how `FxFormControl` exposes required, the input component already does it).
   Test: `required` → `aria-required="true"` on the combobox.

## Step 2 – Showcase

1. **Overflow at 375 px:** `/field` input-group demo (366 px in a 360 px card, "Go" cut off) – the group must be able
   to shrink (`min-w-0` on the input, or the demo width); `/tree-select` demo uses `w-96` → `w-full max-w-96`. Check
   other demos with fixed `w-*` widths ≥ 20rem the same way (grep `w-8[0-9]\|w-9[0-9]\|w-\[` in `pages/**/examples`).
2. **Search ranking (Ctrl+K):** "tab" ranks API hits ("Button > disabled" via "tabindex") above the Table and Tabs
   pages. Page titles (and title prefixes) must rank above API/section hits – see `projects/showcase/src/app/search/`.
   Test the ranking function (pure) with this case.
3. **Theme popover shifts the layout** (scroll block removes the scrollbar, top bar jumps ~12 px): give the showcase
   root `scrollbar-gutter: stable` (styles.css), check that the drawer/dialog scroll block no longer shifts either.
4. **/forms: Reset leaves the volume slider at 0** instead of its initial value: check the demo's reset (probably
   `form.reset()` without initial values → use `nonNullable` controls / reset with the initial value).
5. **Stepper demo spacing:** step content text sits ~2 px above the Back/Next buttons ("Basic" and other demos) –
   add the missing gap in the demo (or in `fx-step-panel` if all demos lack it – decide by whether the panel or the
   demo owns the footer).
6. **Datepicker demos without placeholder** ("Button bar and clear", "min and max"): add placeholders like the others.

## Not planned (recorded, no change)

- Menu: arrow keys reach disabled items – WAI-ARIA APG keeps disabled menu items focusable; intended (tabs skip them,
  also per APG).
- Toast close button is the last tab stop (overlay at the end of the DOM) – standard overlay behavior.
- ~~Toast: Escape on a focused toast leaves focus on `body`~~ – owner decision 2026-11-30: focus moves to the next
  toast, else back to the element it came from (`FxToastContainer` remembers the `focusin` origin). Done.
- Select highlights the first match when filtering, MultiSelect/Listbox a selected one – existing behavior.
- Table "State storage" and "Lazy" share a sessionStorage key – not true: keys are `showcase-table-state-storage` and
  `showcase-table-lazy` (checked in the examples).
- Tabs "Scrollable" / Stepper "Many": native horizontal scrollbar visible – fine for now.
- Organization chart wider than its card, clipped without scroll hint – check in step 2 whether the card scrolls; if
  it does not, make the chart container `overflow-x-auto`.

## Open questions

(Implementer: add questions here instead of guessing.)

Step 1 (implementer, no Chrome permission was granted, so CSS fixes are unverified in the browser):

- Item 3: the CDK does not load its visually-hidden rule for `LiveAnnouncer` (only for `cdkAriaLive` etc.), so the rule
  now ships in `theme.css`. Please confirm on /toast that the text is hidden.
- Item 6: cause assumed (not measured): `overscroll-contain` on the options lists inside the panel body blocks wheel
  chaining even when they do not overflow; fixed with `overscroll-auto!` on descendants of the panel body.
- Item 7: editing cell now has no padding and the editor has `w-0 min-w-full`; needs a visual check (row height,
  column widths, `fx-select` and plain `input` editors, alignment of text 12 px left of the display text).
- Item 8: the backdrop of a leaving overlay gets `pointer-events: none`; no test (it would assert an inline style).
- Item 9: `required` also comes from `Validators.required` on the bound control (`FxFormControl.isRequired`); the
  other controls (datepicker, checkbox, toggle, radio group) still bind `required()` only.

Step 2 (implementer):

- Item 2: gigamenu's built-in filter keeps registration order and cannot rank per query, so the docs index is now one
  `registerProvider('docs', …)` provider backed by `search-rank.ts`. Side effect: with an empty query the palette
  shows the "no results" text (hint text changed to "Type to search …") instead of the first 12 entries. Acceptable,
  or should the empty state list the pages?
- Item 5: the gap was added in the demos (`mb-3` on the content paragraph), not in `fx-step-panel`, because the
  footer buttons are demo content.
- Datepicker "Float label" has no placeholder on purpose (the label floats).
