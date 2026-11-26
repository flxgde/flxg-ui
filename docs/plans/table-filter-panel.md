# Table filter panel (overlay on the left edge of the table): plan

Status: done. Steps 1, 2 and 3b implemented (2026-11-24), step 3 reduced to a minimal showcase demo and docs; browser
check done 2026-11-26 (position, short table, 380px table with horizontal scroll: panel full width and not clipped,
keyboard, wheel, light/dark, console). The owner answered the open questions (see "Decisions from the owner" at the end).
Written for an implementing agent. Read `CLAUDE.md`, `docs/CONVENTIONS.md`, `docs/TESTING.md`,
`docs/ARCHITECTURE.md` and `docs/plans/M5.md` first (how the table, its filters and the FX_TABLE injection (now `FX_TABLE_API`) work).

Goal: instead of one funnel popover per column, all filters of a table live in ONE panel, like the filter column of
Amazon: a "Filters" button with the number of active filters, a panel with all filters stacked (one section per
column), "Clear all" and a button "Show N results". Owner decision: the panel is **not off canvas** (no viewport
drawer). It is positioned **absolutely over the left edge of the table**, inside the table's own box.

(Earlier idea, dropped: a general `@flxg/ui/drawer` plus a drawer-based filter. The Drawer stays in M7 as a normal
roadmap item, it is not needed here.)

## Decisions (made while planning – do not change without asking)

- **Layout:** the table host gets a positioning context (`relative`). The panel `fx-table-filter-panel` is rendered
  inside it as `absolute inset-y-0 start-0` over the table area (caption, header and rows; the paginator below
  stays visible and usable), width `min(var(--fx-filter-panel-width, 20rem), 100%)`, own scrolling (`overflow-y:auto`)
  when its content is taller than the table, a minimum height so a short table (few rows) still shows several
  filters, `z-index` above the table content, surface classes `FX_OVERLAY_PANEL` (rounded, border, shadow) and a slide
  / fade-in with `starting:` transitions like the popover. On narrow tables (< 28rem) the panel is full width of
  the table. The table's horizontal scroll container must not clip the panel: check how `table.html` nests the scroll
  container and place the panel outside of it (a wrapper `relative` element around scroll container + panel).
  No viewport positioning, no CDK overlay, no scroll lock.
- **Not modal:** no backdrop over the page. The table to the right of the panel stays visible and interactive (the
  user watches the rows filter live). Closing: close button in the panel header, Escape (while focus is inside the
  panel or on the toggle), the toggle button again, and the footer button "Show N results". Outside click does NOT
  close it (see open questions). Focus: on open the first control in the panel gets focus, on close focus returns to
  the toggle; no focus trap (it is not modal). Semantics: `role="region"` with `aria-label` ("Filters"), the toggle
  button has `aria-expanded` + `aria-controls`.
- **Reuse the filter controls, do not duplicate them.** Extract the control part of `fx-table-column-filter`
  (text input, yes/no select button, custom `fxFilter` template, clear) into a component `fx-table-filter-field`
  (input `column`, `value`, `template`, output `valueChange`; the label is rendered by the caller). The popover
  version (`fx-table-column-filter`) and the new panel both use it. Behavior and tests of the popover stay unchanged.
- **Filter panel content:** every filterable column (config `columns` with `filter`, plus `fx-table-filter` blocks
  registered in template mode) as a labeled section (`header`, else `field`), a header row (title "Filters" + close
  button), "Clear all" (disabled without active filters) and a footer with "Show N results" (N = filtered total,
  live, `aria-live="polite"`) which closes the panel.
- **Built-in convenience:** `<fx-table filterDisplay="panel">` (PrimeNG: `filterDisplay: 'row' | 'menu'`; here
  `'menu'` = today's popover per column (default), `'panel'` = new). With `'panel'` the per-column funnels in the
  header are NOT rendered, and the table renders a toolbar button "Filters" with a badge (number of active filters)
  at the start of the caption area (before custom `fxTableCaption` content, which stays available). For own placement:
  `<fx-table-filter-toggle />` (same button, injects the table) and `table.openFilters()` / `closeFilters()`;
  `filterPanelOpen` is a `model<boolean>` so apps can control it.
- **Apply behavior:** live (like Amazon): every change updates `state.filters` immediately and resets to the first
  page (existing rule). No pending/apply mode in this milestone.
- **State:** nothing new in `FxTableState`; the open flag is UI only.
- **Labels (config.ts, translatable):** `filters` ("Filters"), `clearAll` ("Clear all"), `showResults`
  ("Show {0} results"), `activeFilters` (aria text of the badge, "{0} active filters"), singular `showResultsOne` ("Show 1 result") and
  `activeFiltersOne` ("1 active filter"), reuse `close`.
- **Files:** one class per file, max 150 lines (lint), signals only, OnPush, Tailwind classes in `*.styles.ts`.
  English texts only. No new runtime dependencies. `table.ts` must not grow: put the panel state into a small base
  class in the existing `FxTableData` / `FxTableTemplate` chain or into the panel component itself.

## Steps (commit after each when lint, test, build and `npm run search-index` pass)

1. **Refactor:** extract `fx-table-filter-field` from `fx-table-column-filter`; the existing table tests must stay
   green without changes.
2. **Panel + toggle:** `fx-table-filter-panel`, `fx-table-filter-toggle`, `filterDisplay` input, `filterPanelOpen`
   model, `openFilters()` / `closeFilters()`, labels, badge, live result count, funnels hidden in `'panel'` mode in
   both config mode and template mode (`fx-table-filter` blocks render nothing inline but still register their
   column so the panel lists them), wrapper layout so the panel is not clipped by the horizontal scroll container.
   Tests (few, behavior): panel lists the configured filters, changing a field filters the rows and updates the count
   and the badge, clear all, funnels are hidden in panel mode, Escape closes and focus returns to the toggle,
   `aria-expanded` of the toggle.
3. **Showcase + docs:** demo "Filter panel" on the table page (config mode with text, boolean and a custom `in`
   checkbox filter; a short template-mode example), API rows, MIGRATION note (`filterDisplay`), ARCHITECTURE note,
   ROADMAP tick, then a browser check with `showcase-reviewer` (panel position over the left edge, short and tall
   tables, horizontal scroll, narrow window, dark and light, keyboard).

## Decisions from the owner (2026-11-24)

1. Outside click does **not** close the panel (the table stays usable while it is open).
2. The panel covers the table area (caption, header, rows); the paginator stays free.
3. A built-in `filter: 'options'` is wanted, but as its own later step (3b below), not together with steps 1-2.
4. Active filter chips above the table: later, not now (ROADMAP TODO).
5. Live filtering, no Apply mode.

## Step 3b: options filter (implemented 2026-11-24)

Built-in `filter: 'options'` on a column: a checkbox list built from `FxTableColumn.filterOptions` (the option helpers
of `@flxg/ui/listbox` / `lib/option.ts`), `matchMode` defaults to `in`, the value is an array. Works in the popover and
in the panel through `fx-table-filter-field`; also available as `type="options"` on `fx-table-filter`. Replaces the
hand-written `custom` + `in` checkbox templates in the showcase. Not part of steps 1 and 2.

## Later (not planned now)

- Active filter chips above the table (removable chips of the applied filters), see ROADMAP TODO.

## Deviations while implementing

- In `'panel'` mode the toggle and the caption stay in a toolbar row **above** the positioned box, so they are not
  covered by the panel (the toggle must stay reachable). The panel covers header and rows, the paginator stays free.
- Narrow tables: the table wrapper is a CSS container (`@container`); below 28rem (`@max-md:w-full`) the panel is full
  width, above it `min(var(--fx-filter-panel-width, 20rem), 100%)`.
- Review fixes: focus moves into the panel only when a user action opened it (toggle, `openFilters()`), not for an
  initial / programmatic `filterPanelOpen`; Escape is ignored when `defaultPrevented` or while a control inside the
  panel has an open overlay (`aria-expanded="true"`: select, popover); one close path
  `closeFilters({ restoreFocus: true })` (header ×, footer button, Escape); the panel exists only in panel mode;
  result count announced in a separate `role="status"` region after 500 ms without change; the toggle's count is part
  of its `aria-label` ("Filters, 2 active filters").

## Deviations in step 3b

- The checkbox list is its own component `fx-table-options-filter` (used by `fx-table-filter-field`); the search field
  appears from 8 options (`OPTIONS_FILTER_SEARCH_THRESHOLD`) and uses `labels.filter` as `aria-label`, the case-insensitive
  `filterOptions` helper with the config locale and `labels.noResults` for an empty result.
- The list group is named after the column header (`header ?? field`), also in the popover (where the other controls
  use "Filter {header}").
- The showcase "Filters" demo keeps `fxFilter` for the date column; the panel demo has no custom template any more.
  `Member` got a `country` field for the long (searchable) options list.
