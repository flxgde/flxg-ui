# Table filters in an off-canvas drawer (Amazon style): plan

Status: planned (2026-11-24), waiting for owner review of the open questions at the end.
Written for an implementing agent. Read `CLAUDE.md`, `docs/CONVENTIONS.md`, `docs/TESTING.md`,
`docs/ARCHITECTURE.md` and `docs/plans/M5.md` first (how the table, its filters and the FX_TABLE injection work).

Goal: instead of one funnel popover per column, the owner wants all filters of a table in an off-canvas panel that
slides in from the side, like the filter menu of Amazon: a "Filters" button with the number of active filters, a panel
with all filters stacked (one section per column), "Clear all" and a footer button "Show N results".

## Decisions (made while planning – do not change without asking)

- **Two parts, in this order:** (A) a general **Drawer** component `@flxg/ui/drawer` (PrimeNG `p-drawer`, 2 uses in
  the app, so it moves from M7 into this work), (B) the table filter panel and `filterDisplay="drawer"` built on it.
- **Drawer** is declarative like `p-drawer` (`<fx-drawer [(visible)] position header>`) and built on `@angular/cdk/dialog`
  (`Dialog.open(templateRef, …)`): focus trap, Escape, backdrop click, focus restore and scroll lock come from the CDK,
  as in `@flxg/ui/dialog` (read `dialog.service.ts`, `dialog-layout.ts`, `dialog.styles.ts` and copy the structure).
  `position`: `left` (default) | `right` | `top` | `bottom`; width `min(24rem, 100vw)` (CSS variable `--fx-drawer-width`),
  slide-in with `starting:` transitions like the dialog/popover animations, `modal` (backdrop, default true),
  `dismissable` (Escape + backdrop, default true), header text + close button (`labels.close`), footer slot
  (`fx-drawer-footer`), content scrolls inside, accessible name (`aria-label` or header). Full-screen on small screens
  for `left`/`right` is a CSS concern only (width `100vw` below a breakpoint).
- **Reuse the filter controls, do not duplicate them.** Extract the control part of `fx-table-column-filter`
  (text input, yes/no select button, custom `fxFilter` template, clear) into a component `fx-table-filter-field`
  (input `column`, `value`, `template`, output `valueChange`; label rendered by the caller). The popover version
  (`fx-table-column-filter`) and the new panel both use it. Behavior and tests of the popover stay unchanged.
- **Filter panel** `fx-table-filter-panel`: lists every filterable column (config `columns` with `filter`, plus
  `fx-table-filter` blocks registered in template mode) as a labeled section (`header` or `field`), "Clear all"
  (disabled without active filters) and an optional footer. It gets its table by injection (`FX_TABLE`, via
  `injectTable()`) or by an input `table` (a template reference `#t` on `<fx-table>`, so the panel can live in a
  drawer or a permanent sidebar OUTSIDE the table: `fx-table` gets `exportAs: 'fxTable'` and exposes the small
  public `FxTableApi` already used by the blocks).
- **Built-in convenience:** `<fx-table filterDisplay="drawer">` (PrimeNG names it `filterDisplay: 'row' | 'menu'`;
  default here `'menu'` = today's popover per column, `'drawer'` = new). With `'drawer'` the per-column funnels in the
  header are NOT rendered, and the table renders a toolbar button "Filters" with a badge (number of active filters)
  that opens an `fx-drawer` containing the panel. The button is rendered at the start of the table caption area
  (before a custom `fxTableCaption` content, which stays available). A consumer who wants own placement uses
  `<fx-table-filter-toggle />` (same button, injects the table) or opens the drawer through `table.openFilters()`.
- **Apply behavior:** live (like Amazon): every change updates `state.filters` immediately; the drawer footer shows
  "Show N results" (N = `total()` after filtering, live) which closes the drawer, and "Clear all". No pending/apply
  mode in this milestone (see open questions).
- **State:** nothing new in `FxTableState`; the drawer is UI only (open flag is an internal signal; `filterDrawerOpen`
  is a `model` so apps can control it). Filtering still resets the page to the first one (existing rule).
- **Labels (config.ts, translatable):** `filters` ("Filters"), `clearAll` ("Clear all"), `showResults`
  ("Show {0} results"), `activeFilters` (aria text of the badge, "{0} active filters"), reuse `close`.
- **A11y:** the toggle button has `aria-expanded` / `aria-haspopup="dialog"`, an accessible name with the active
  count, the drawer is a modal dialog (`role="dialog"`, `aria-modal`, name from header), focus goes to the first
  control and returns to the toggle on close, the live result count is `aria-live="polite"`.
- **Files:** one class per file, max 150 lines (lint), signals only, OnPush, Tailwind classes in `*.styles.ts`.
  English texts only. The library must not get new runtime dependencies (CDK only).

## Steps (commit after each when lint, test, build and `npm run search-index` pass)

1. **Drawer** (`projects/ui/drawer`): `FxDrawer`, `FxDrawerFooter`, styles, types, entry point, 2–3 behavior tests
   (opens/closes via `[(visible)]`, Escape and backdrop close unless `dismissable=false`, focus returns, `aria`
   semantics, position class does not matter for tests), showcase page `drawer` (positions, header/footer, long
   content scroll, modal off), NAV entry, MIGRATION row for `p-drawer` (note: `[(visible)]`, `position`, `modal`,
   `dismissable`, `header`, `closeOnEscape` → `dismissable`), ROADMAP tick (remove Drawer from M7).
2. **Refactor:** extract `fx-table-filter-field` from `fx-table-column-filter`; existing table tests must stay green
   without changes.
3. **Filter panel + toggle:** `fx-table-filter-panel`, `fx-table-filter-toggle`, `exportAs`, `table.openFilters()`,
   `filterDisplay` input, labels, badge, live result count, hide header funnels in `'drawer'` mode in both config
   mode and template mode (`fx-table-filter` blocks render nothing inline when the table is in drawer mode but still
   register their column so the panel lists them). Tests: panel lists configured filters, changing a field filters
   the table and updates the count and the badge, clear all, funnels are hidden in drawer mode, panel outside the
   table through `[table]`.
4. **Showcase + docs:** demo "Filter drawer" on the table page (config mode with text, boolean and a custom `in`
   checkbox filter; plus a short template-mode example), the panel in a permanent sidebar variant as a second small
   example (shows the "Amazon desktop" layout), API rows, MIGRATION notes (`filterDisplay`), ARCHITECTURE note,
   ROADMAP, then a browser check with `showcase-reviewer` (desktop and narrow window, dark and light, keyboard).

## Open questions for the owner (answer before step 3)

1. **Live or "Apply"?** Live matches Amazon and the current popover behavior. An "Apply" mode (changes are staged,
   the table updates on "Show results") is more work (staged state in the panel) – needed?
2. **Active filter chips** above the table (Amazon shows the applied filters as removable chips) – wanted as part of
   this, or later (a small `fx-table-active-filters` component using the Chip we already have)?
3. **Option lists:** Amazon facets are checkbox lists. Today those are `custom` templates with `matchMode="in"`.
   Add a built-in `filter: 'options'` (checkbox list from `filterOptions`, matchMode `in`) so the drawer is useful
   without writing templates? Recommended, but it is new scope.
4. **Placement and side:** toolbar button at the start of the caption (proposed) and drawer from the left (Amazon),
   or from the right?
5. **Permanent sidebar** (desktop) vs drawer: build only the drawer + exposed panel (proposed), the sidebar layout is
   then the consumer's markup.
