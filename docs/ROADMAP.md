# Roadmap

Status of @flxgde/ui. Tick items off when done (lint + tests + build + showcase page + MIGRATION row).

## Next steps

1. ~~Owner review of M3 and M4~~ done (2026-11-26): open questions decided, M4 pages checked in the browser and the
   findings fixed (see the decisions at the end of `docs/plans/M3.md` and `docs/plans/M4.md`).
2. ~~Refine the app scan~~ done (2026-11-24), results under "App scan results" below.
3. ~~Owner review of M5 and M6~~ done (2026-11-26): browser check of the table and datepicker pages incl. the date
   filter (Escape order fine in 4 runs); DatePicker marks the control dirty on invalid text; API tables wrap.
4. ~~M7 (Navigation & layout)~~ done (2026-11-26): inline dialog + drawer, tabs, stepper, progressbar, breadcrumb,
   each reviewed and browser-checked incl. RTL and a narrow width.
5. ~~Showcase examples as full files~~ done (2026-11-26): every live demo is a self-contained `*.example.ts`.
6. ~~Agent docs (markdown files)~~ and ~~theme designer~~ done (2026-11-26), both reviewed; MCP server stays a TODO.
7. **Next (owner, 2026-11-26):** nothing is implemented until the owner has reviewed
   - `docs/plans/owner-questions.md` (decisions taken while the owner was away),
   - the open questions in `docs/plans/docs-layout.md` (responsive docs, API tab, theme designer side-by-side) and
     `docs/plans/motion.md` (transitions in all components).
     Then implement docs layout and motion (order to be decided), then the theme contrast TODO, then M8.
     Update 2026-11-26: open questions of both plans decided; docs layout and motion ran in parallel (two worktrees)
     and are **done** (both merged into `main`). Decisions taken on the way: `docs/plans/owner-questions.md` →
     "Docs layout + motion".
8. ~~Open owner questions~~ decided (2026-11-26): toast default life 8 s, reduced motion stays instant, prettier in
   `npm run lint`, contrast fix via darker success/info + `--fx-warn-text`.
9. ~~Theme contrast~~ done (2026-11-26); tooltip Escape fixed; content width grows on >= 1920 / 2560 px screens.
10. ~~Theme presets Relief / Soft / Sharp + top bar Theme menu~~ done (2026-11-26); component bundles done; all
    themes reach 3:1 for control borders and the focus ring.
11. **Next:** owner review in the browser (presets, motion, colors), then M8 (plan first). Filter panel + tooltip
    TODOs fixed (2026-11-26). M8 planned without an app scan (`docs/plans/M8.md`), steps 1–6 next.
12. **M8 done (2026-11-27)** – Tree, TreeSelect, TreeTable, OrganizationChart (steps 2+4 and 3+5 in parallel
    worktrees). Also done: theme designer shared tokens, API tab groups. **Next:** browser check of all new pages
    (Chrome was not connected), owner decisions on the M8 open questions, then the PrimeNG migration command plan.
13. **PrimeNG migration command done (2026-11-27)** – `ng g @flxgde/ui:primeng-migration --path …`
    (`docs/plans/primeng-migration.md`, 8 steps, each reviewed + fixed; 95 schematic specs, golden sample app, real CLI
    run on the packed library). Remaining limits are listed in the plan (ICU, unknown inputs → ROADMAP). Not yet
    tried on the real consumer app. Menu extensions and toast template done the same day; float label for textareas done too.
14. **Full-project review (2026-11-29)** – code review (clean code) + browser review of the whole showcase. Bugs
    B1–B5 + test hygiene fixed (`docs/plans/review-fixes.md`: MultiSelect `aria-labelledby`, a leaving dialog/popover
    no longer swallows Escape, live tooltip text, injected `DOCUMENT`, showcase copy fallback). Follow-ups:
    - ~~**Public API cut before 0.1.0**~~ **done (2026-11-30)** (review C1; 358 → 286 public exports + 67 in
      `@flxgde/ui/private`, three checks in `scripts/check-public-api.mjs`) (`docs/plans/api-cut.md`, owner 2026-11-30:
      `@flxgde/ui/private` + explicit barrels, table template directives official): `public-api.ts`, `listbox`, `table` (~45 exports), `tree` export
      internal building blocks – decide what stays public, document it.
    - ~~**Clean-code plan**~~ **done (2026-11-29)** (`docs/plans/clean-code.md`, 4 steps; owner decisions 2026-11-29: past-tense output names,
      table only gets a layer diagram – composition instead of the 9-layer inheritance stays a TODO) (review C2–C17): shared `FxDropdownTrigger` (Select/MultiSelect/TreeSelect), core helpers
      (`getPath` 3×, id encoding 2×, FOCUSABLE 5×, placeholder format 6×, `fxDevWarn`, copy feedback 3×,
      `aria-sort` 2×), output naming rule (`chosen`/`picked`/`pick`, `closed`/`dismiss`/`closeRequest`,
      `valueChange` vs `model()` in table filters), table inheritance diagram, magic numbers, non-null assertions,
      dead exports (`startOfMonth`), files at the 150-line limit, `tslib` dependency in ARCHITECTURE.
    - ~~**Unverified bugs** B6–B9~~ done (2026-11-29, `docs/plans/review-bugs-b6-b9.md`: B6 not reproducible, B7 +
      B9 fixed, B8 fixed by the clean-code plan): lazy table may load twice on init (`table-source.ts`), option list keeps the active
      index when options change, virtual-scroll item size NaN, slider division by zero.
    - ~~**Browser:**~~ full showcase review done (2026-11-30, two batches, light/dark, 375/1280/1920 emulated);
      fixes in `docs/plans/browser-review-fixes.md` (dropdown panel width, z-index isolation, visible live announcer,
      selectionLimit, time field arrows, filter panel wheel, cell editor layout, drawer click after Escape,
      `aria-required`, toast focus return, search ranking, demo overflow). Originally: ~35 pages only checked for overflow at
      375 px (no laptop/wide, dark mode only on a few pages); datepicker close after Enter unclear.
15. ~~**Repo audit (2026-12-06)**~~ done (2026-12-06) – 19 findings fixed in `docs/plans/audit-fixes.md` (steps 1–7,
    each reviewed; slider + popover browser-checked). Not done: finding 20 (pass-through wrappers), numeric string
    sort. Next release ships the corrected tarball (CI hidden files) and the tag-on-main check runs for the first time.

## M0 – Workspace ✅

- [x] Angular 21 toolchain, library `projects/ui` + showcase `projects/showcase`
- [x] Theme tokens (`theme.css`), Tailwind 4 mapping, dark mode
- [x] `FxFormControl` base (signals + CVA), `provideFxUi()`
- [x] ESLint, CI (lint, test, build, publish on tag), docs
- [x] Showcase: table of contents per page

## M1 – Foundation ✅

- [x] button (`fxButton`), input (`fxInput`), checkbox, radio (group), toggle
- [x] tag, badge, spinner, card, panel

## M2 – Overlays (global via services) ✅

- [x] Toast service + container (`FxToast`, auto-attached via CDK overlay, LiveAnnouncer)
- [x] Confirm service → `Promise<boolean>` (`FxConfirm`)
- [x] Dialog service (`FxDialog`, `cdk/dialog`) → `FxDialogRef` (`closed` promise, `result` signal), `fx-dialog` layout
- [x] `fxTooltip` directive (AriaDescriber)
- [x] Popover (`fx-popover` + `[fxPopoverTrigger]`)
- [x] Menu (`fx-menu` + `[fxMenuTrigger]` on `cdk/menu`)

## App scan (2026-11-24)

Used in the app, by number of tags/imports. Not used at all: AutoComplete, InputNumber, Popover (already built).

- Already covered: Button (161), DynamicDialog (29), Tooltip (18), ToggleSwitch, Checkbox, RadioButton, Spinner,
  Panel, Tag, Badge, Toast, ConfirmDialog, Menu
- Big: Table (31 + sortIcon 27 + columnFilter 26), DatePicker (~24), Select (17), MultiSelect (~21)
- Small but frequent: Message (73), Skeleton (47), IconField/InputIcon (14), Divider (13), FloatLabel (12),
  inline `<p-dialog>` (12), BlockUI (8)
- Rare: Stepper (5 files), Tabs (4), Avatar, Chip, MeterGroup, Drawer, InputGroup, Slider, Listbox, SelectButton,
  Tree, TreeTable, TreeSelect, OrganizationChart, Timeline, Inplace, Breadcrumb, IftaLabel, OverlayBadge,
  `pAutoFocus`, Chart

### App scan results (2026-11-24)

- **Table (31 uses, 24 files):** columnFilter 42, sortIcon 37, pSortableColumn 32, pSelectableRow 18, pRowToggler 10,
  pEditableColumn 7, pReorderableColumn 4, header/row checkbox 3, pFrozenColumn 1. Inputs: `rows` 20,
  `rowsPerPageOptions` 16, `loading` 16, `paginator` 11, `selectionMode` 10, `sortField` 10, `dataKey` 8,
  `sortOrder` 5, `globalFilterFields` 5, `stateStorage` 4, `expandedRowKeys` 3, `onLazyLoad` 3 (`totalRecords` 2),
  `customSort` 2; single use: scrollable/`scrollHeight`, `virtualScroll`, `resizableColumns`, `multiSortMeta`,
  `rowGroupMode`, `groupRowsBy`, `metaKeySelection`, `filters`, `onFilter`, `onRowSelect`.
  Templates: header, body, emptymessage 7, filter 5, caption 5, colgroup 2.
- **DatePicker (6 files):** `selectionMode` single and range, `showTime` 1, `dateFormat` 1, `appendTo` 1.
- **Not yet covered, rare:** Stepper (4 stepper / 18 step-panel), Tabs (4), Tree 3, Drawer 2, OrganizationChart 2,
  TreeSelect, Timeline, Slider, Inplace, Breadcrumb 1 each, Progress(Bar) 6 (`<p-progress…`, check whether bar or spinner).

## M3 – Quick wins (small, high usage) ✅

Plan: `docs/plans/M3.md`.

- [x] Field contract in the core (`filled` / `focused` / `invalid` / `disabled`), implemented by `fxInput` and
      `FxFormControl`
- [x] Severity icons + colors shared by Message and Toast
- [x] Message (inline, severities, closable)
- [x] Skeleton
- [x] Divider
- [x] IconField / InputIcon (icon inside `fxInput`), InputGroup + addon
- [x] FloatLabel / IftaLabel
- [x] BlockUI (block a region or the page)
- [x] Avatar, Chip, MeterGroup, `fxBadge` overlay directive (OverlayBadge)

## M4 – Selection ✅

Plan: `docs/plans/M4.md`.

- [x] Decide: `@angular/aria` or CDK as the base of the option list → CDK (see ARCHITECTURE.md)
- [x] Core: option helpers (accessors, deep equality / `dataKey`, filtering), new labels
- [x] `keepIndexInView` – shared virtual scroll helper, also for the table (was `@flxgde/ui/scrolling`, now in
      `@flxgde/ui/private` since the API cut)
- [x] `@flxgde/ui/listbox`: option list (keyboard on data, filter = the autocomplete, virtual scroll), Listbox, dropdown overlay
- [x] Select, MultiSelect incl. option groups and removable chips (no standalone AutoComplete)
- [x] SelectButton
- [x] Select + MultiSelect in all four forms integrations

## M5 – Table (`cdk/table`) ✅

Plan: `docs/plans/M5.md` (scope from the app scan, see below).

- [x] Config mode: `[columns]`, `fxCell` overrides (step 1)
- [x] Template mode: `fxTableHeader` / `fxTableRow` / caption / empty / colgroup with `fxSortable`, `fx-table-filter`, `fxSelectableRow`, checkboxes, `fxRowToggler` (step 5)
- [x] Sorting (single + `multiSortMeta`, `customSort`) (step 2)
- [x] Column filters (42× in the app): text, boolean, custom (`fxFilter` template), global filter (step 3b); date filter (M6)
- [x] Paginator (`rows`, `rowsPerPageOptions`, `[(rows)]`, report template) (step 3a)
- [x] Loading + empty templates (Skeleton) (step 1)
- [x] Selection (single / multiple, `dataKey`, header + row checkbox) (step 4a)
- [x] Row expansion (`expandedRowKeys`, `fxRowExpansion`) (step 4b)
- [x] Lazy mode (`lazy`, `lazyLoad`, `totalRecords`) and `stateStorage` (step 6a)
- [x] Scroll height + virtual scroll (step 6b; native CDK table virtual scrolling, not `keepIndexInView`)
- Inline cell editing (7×) and column reorder (4×): built 2026-11-27 (`docs/plans/table-editing-reorder.md`)
- Dropped (1 use each, rebuild in the app): row grouping, resizable columns, frozen columns, `metaKeySelection`

## M6 – DatePicker ✅

6 files in the app. Modes needed: **single and range** (`selectionMode`), `showTime` (1×), `dateFormat` (1×),
`appendTo` (1×, our overlay covers it). Not used: inline, month/year view, multiple, `timeOnly`.

- [x] Calendar grid, Intl localization, single + range selection, optional time, date format (helpers, format / parse, week start, `FxConfig.firstDayOfWeek`, inline `fx-calendar`, `fx-datepicker` with input and popup)
- [x] Table date column filter (single + range) on top of the DatePicker (step 4: `filter: 'date'`)
- [x] Plan `docs/plans/M6.md`

## M7 – Navigation & layout ✅

Plan: `docs/plans/M7.md`.

- [x] Inline dialog (`fx-inline-dialog`, built but discouraged) + Drawer (step 1)
- [x] Tabs (step 2)
- [x] Stepper (step 3)
- [x] ProgressBar + Breadcrumb (step 4)
- [x] Inplace (2026-11-27, `docs/plans/inplace.md`)
- [x] Slider + Timeline (2026-11-27, `docs/plans/slider-timeline.md`, reviewed and browser-checked)

## Showcase docs layout (owner request 2026-11-26) ✅

The docs are tuned for laptop widths; much of a big screen is wasted and phones are not considered. Plan first
(`docs/plans/docs-layout.md`), together with the API tab request.

- [x] Responsive page layout: mobile (sidebar as drawer, TOC hidden or collapsible, demos and code full width),
      big desktops (wider content, demos/code side by side where useful, no fixed narrow column)
- [x] Theme designer: preview next to the token list on wide screens (sticky), stacked on small screens
- [x] API as a second tab of each component page (like PrimeNG's "Features | API") and nicer API formatting
- [x] Browser check at phone, laptop and wide desktop widths (scripted sweep of all routes at 390 / 1280 / 1920 px
      via same-origin iframe; real window resize not possible with the Chrome tools)

## Versioned docs (owner request 2026-11-26) – built in CI (release plan step 4, 2026-11-30); deploy waits for the owner's docs host

The showcase must serve the docs of every released version (v0.1, v0.2, …) side by side. Rough idea: one showcase
build per release tag under `/vX.Y/`, the latest at `/`, plus a version picker; the agent docs already ship per
version inside the npm package. Plan before the first publish (`docs/plans/versioned-docs.md`).

- [ ] Plan: hosting (GitHub Pages / own host), build per tag in CI, version picker, search index per version
- [ ] Deploy: waits for the owner's docs host (later, owner 2026-12-06); CI builds the docs per tag already

## Motion – transitions for all components (owner request 2026-11-26) ✅

Short but noticeable transitions everywhere, so the UI feels fluid. Plan first (`docs/plans/motion.md`).
Starting point: `--fx-transition` (150 ms) exists and is 0 with `prefers-reduced-motion`; overlays already fade/slide
in via `starting:`; about 20 entry points have some transition, the rest none, and exit animations are missing
(toast TODO).

- [x] Inventory per component (enter/leave of overlays, popups, toasts, dialogs, drawer; state changes: hover,
      focus ring, checked, expanded/collapsed panels and rows, tab/step switch, tag/chip removal, progress, skeleton)
- [x] Shared motion tokens (durations, easing) in theme.css, reduced-motion respected everywhere
- [x] Exit animations without the animations package (`@starting-style`, `transition-behavior: allow-discrete`, or
      Angular 21's `animate.leave`) – decide in the plan
- [x] Implement per component group, browser check (computed-style measurements per step; reduced motion could
      not be emulated with the Chrome tools – only verified via the 0 ms tokens)

## Theme presets (owner request 2026-11-26) ✅

Optional presets on top of the unchanged default theme, CSS only, `@import '@flxgde/ui/themes/<name>.css'` +
`data-fx-theme="<name>"` (global or scoped). Plan: `docs/plans/theme-presets.md`.

- [x] Surface/typography hooks in the components (defaults = today's look)
- [x] Relief (raised buttons, layered surfaces, recessed controls, uppercase headings) – light + dark
- [x] Soft and Sharp presets
- [x] Showcase: sticky top bar with a Theme menu (preset, dark mode, accent, radius); theme designer preset selector
- [x] Docs, contrast check per preset, browser check

## M8 – Trees (rare, large) ✅

Plan: `docs/plans/M8.md` (no detailed app scan – PrimeNG core only; owner decisions 2026-11-26: `expandedKeys`
model, lenient filter, slim TreeTable, simple OrganizationChart).

- [x] Core tree model (flatten, expandedKeys, checkbox propagation, filter)
- [x] Tree (2026-11-27; own key handling instead of `TreeKeyManager`, see M8.md)
- [x] TreeSelect (2026-11-27; trigger stays a `div role="combobox"` like fx-multiselect – chip buttons inside;
      name via `aria-label` / `aria-labelledby`)
- [x] TreeTable (slim `fx-tree-table`, 2026-11-27)
- [x] OrganizationChart (2026-11-27; owner: nested list + card buttons with `aria-pressed`, no `role="tree"`;
      without `collapsible` always fully open)
- [x] Browser check of tree / tree-select / tree-table / organization-chart, theme designer, API groups (2026-11-27,
      main features OK, findings and unchecked parts in `docs/plans/m8-followups.md` step 4) (Chrome was not connected on 2026-11-27)
- [x] M8 follow-ups (owner 2026-11-27, plan `docs/plans/m8-followups.md`, done 2026-11-27): TreeSelect shows top-most
      checked nodes, sticky filter, shared tree/table building blocks, generic invalid state (`aria-invalid`) of form
      controls, org chart connectors. Browser check 2026-11-27 OK (tree-select display + chip removal, tree/tree-table
      checkboxes, `*`, lazy demo, invalid state on input/forms/datepicker, org chart, llms links + header layout).
      Unchecked: sticky filter while scrolling (demo too short), Soft preset for tree boxes, invalid transitions on
      select/multiselect/listbox/field (no required demo). "Copy as Markdown" failed (blob type
      `text/markdown` vs. key `text/plain`) – fixed, confirmed by the owner 2026-11-27
- [ ] Keyboard removal of chips (TreeSelect, MultiSelect) – not now (owner 2026-11-27)

## Not planned

- Chart (`<p-chart>`) is a thin Chart.js wrapper – use Chart.js directly in the app
- `pAutoFocus` – native `autofocus` / `cdkTrapFocus` auto-capture; a tiny directive only if needed

## Open TODOs

- [x] Table filter panel: after "Clear all" Escape does not close the panel – fixed 2026-11-26 (focus moves into the
      panel, `docs/plans/filter-tooltip-fixes.md`). Lazy table text filter focus (on open, and back to the trigger on
      Escape): not reproducible, regression test added; reopen with exact steps if seen again.

- [x] Tooltip: Escape does not dismiss a hover tooltip while the pointer stays on the trigger (WCAG 1.4.13 asks for
      dismissal without moving pointer or focus) – found in the motion step 2 browser check (2026-11-26).
- [x] Tooltip: a pending show timer survived `tooltipDisabled` – fixed 2026-11-26 (`attach()` re-checks, disabling
      hides a visible tooltip).

- [x] Theme contrast (WCAG AA) done 2026-11-26 (`docs/plans/theme-contrast.md`): darker light success/info/warn,
      derived severity text colors (`--fx-<sev>-text`, 75 % mix with black/white), solid hover/active shade token,
      status icon on the text color, accent presets per mode; `scripts/check-contrast.mjs` fails the build below
      4.5:1 (text, incl. hover/active/tints) or 3:1 (graphics).
- [ ] Not reproducible in the browser check: icon-only breadcrumb items (the showcase loads no icon font; name covered
      by a unit test) and `prefers-reduced-motion` of the indeterminate progressbar (no emulation in the tools)

- [ ] Table virtual scroll: in one browser run the sticky header scrolled away with a ~170px gap after 5 wheel ticks
      (not reproduced on 2026-11-26 with wheel or `scrollTop`; CDK sets `top: -offset` on the header cells). Re-check
      when the table is used with `virtualScroll` in an app.
- [x] Showcase: live demos for table `stateStorage` and a custom `fxFilter` template

- [x] Table filter panel (all filters in one panel over the left edge of the table, not off canvas): plan `docs/plans/table-filter-panel.md` (steps 1-3 and 3b done, browser check 2026-11-26)
- [x] Table filter panel step 3b: built-in `filter: 'options'` (checkbox list from `filterOptions`, match mode `in`, search from 8 options)
- [ ] Table: removable chips of the active filters above the table (later, owner decision)
- [x] Table: inline cell editing (`pEditableColumn`, 7× in the app) and column reorder (`pReorderableColumn`, 4×) –
      done 2026-11-27 (`docs/plans/table-editing-reorder.md`, 4 steps incl. migration; `rowIndex` in the row context).
- [x] Table: touch-friendly multi sort (2026-11-27, `docs/plans/table-touch-multisort.md`: `additiveSort` input)
- [ ] FxDropdown (select with filter, multiselect, datepicker, tree-select): a mouse click on the trigger during the
      ~200ms leave animation after Escape reopens the popup but focus stays on the trigger (keys do nothing); found
      2026-11-27, exists before and after 13f8624 (A/B browser check). Keyboard reopen and select without filter are fine
- [ ] Table: expose the multi sort priority to screen readers (config-mode badge is `aria-hidden`, template mode
      shows none) and optionally a priority badge in `fx-table-sort-icon`
- [ ] Table: optional per-column comparator (`FxTableColumn.compare`) if the table-level `customSort` turns out to be too coarse
- [x] Scan the consumer app for actually used PrimeNG components/features and adjust the milestones
- [x] Verify the Signal Forms `[formField]` integration (contract test + showcase example)
- [ ] Precompiled CSS build for apps without Tailwind (optional)
- [x] First publish (`0.x`) as `@flxgde/ui` – **done 2026-12-06**: 0.1.0 published manually, 0.1.1 by CI via trusted
      publishing with provenance (repo made public, provenance needs a public repo) – repo side ready (`docs/plans/release-0.1.md` steps 0–4 done 2026-11-30,
      owner steps in `docs/RELEASING.md`: manual 0.1.0 publish, then trusted publisher) (owner 2026-11-29: scope `@flxgde` exists, see `@flxgde/gigamenu`;
      rename planned in `docs/plans/release-0.1.md` step 0; project rename `flxg-utils` → `flxg-ui` in the same step – done 2026-11-30)
- [ ] **Owner TODOs for the release** (2026-11-29, outside the repo – Claude cannot do them):
  - [x] Rename the GitHub repository `flxgde/flxg-utils` → `flxgde/flxg-ui`, then
        `git remote set-url origin git@github.com:flxgde/flxg-ui.git` (before the trusted publisher, npm binds it to
        the repository name)
  - [x] Configure the npm trusted publisher for `@flxgde/ui` on npmjs.com (repo `flxgde/flxg-ui`, workflow file
        `ci.yml`) once release step 3 is merged
  - [ ] Name the docs host (target + access) for the `deploy-docs` placeholder job (release step 4)
  - [x] Decide: rename the `flxg` key in `package.json` (agent docs) to `flxgde`? – owner 2026-11-30: yes, renamed
  - [ ] Press Alt+ArrowLeft on a focused reorderable table header in real Chrome (http://localhost:4300/table, demo
        "Column reorder"): does it move the column or trigger the browser's Back? (the tools cannot send browser
        shortcuts)
  - [x] Push the commits on `main` and the tags `v0.1.0`, `v0.1.1` (2026-12-06)
  - Optional, no hurry (owner 2026-11-29): rename the local folder to `flxg-ui` (copy the Claude memory from
    `~/.claude/projects/-home-flxg-flxgde-flxg-utils/` to `-home-flxg-flxgde-flxg-ui/` if needed)
- [x] Visual check of the remaining showcase pages in a browser – M0–M2 pages checked 2026-11-27 (Relief, light +
      dark, 390 / 1920 px): nothing blocking; fixes chosen by the owner in `docs/plans/m0-m2-fixes.md`. Not checked:
      Default / Soft / Sharp presets on those pages, reduced motion.
- [x] Float label for textareas (2026-11-27, `docs/plans/float-label-textarea.md`; offsets per textarea size via
      `fx-ta-*` markers, browser-checked 2026-11-27)
- [ ] Float label for the DatePicker (later)
- [x] Menu: submenus, `routerLink` items, context menu trigger (2026-11-27, `docs/plans/menu-extensions.md`: groups,
      links, `tiered`, `[fxContextMenuTrigger]`; migration maps p-tieredMenu / p-contextMenu; browser-checked 2026-11-27)
- [x] Toast: exit animation and pause on hover (motion, 2026-11-26)
- [x] Toast: custom content template (2026-11-27, `docs/plans/toast-template.md`; `template` + `data` options, no
      headless mode; browser-checked 2026-11-27)
- [ ] Optional facade service bundling toast/confirm/dialog (`inject(FxOverlay)`) – only if it proves useful
- [ ] Signal Forms: switch boolean controls to `checked` / the pure signal contract once Angular 21 support is dropped
- [x] Showcase: theme designer (2026-11-26, page `theme-designer`, plan `docs/plans/theme-designer.md`) – edit every theme token of `theme.css` (colors, radii, sizes, fonts, light + dark)
      live, preview on the showcase components, export the result as a CSS block of `--fx-*` overrides
- [x] Agent docs (markdown): `projects/ui/resources/best-practices.md` (hand-written) plus
      `resources/components/<name>.md`, `components/index.md` and `guides/<name>.md` generated from the showcase by
      `scripts/build-agent-docs.mjs` (part of `npm run build:ui`, `npm run agent-docs` alone regenerates them),
      announced in `package.json` under the `flxg` key (same shape as Angular's `angular` key); plan
      `docs/plans/agent-docs.md`
- [x] Theme designer: mode-independent tokens (radius, sizes, motion, typography) edited once for both modes
      (owner request 2026-11-27, `docs/plans/theme-designer-shared.md`; browser check still open – Chrome was not
      connected)
- [x] (2026-11-27, `docs/plans/theme-designer-optional-tokens.md`) Theme designer: preset-only tokens are not editable (`--fx-button-radius` of Soft, `--fx-<sev>-shade` /
      `--fx-<sev>-text`) – add them to `THEME_TOKENS` or document why not
- [x] Showcase API tab grouped (owner request 2026-11-27, `docs/plans/api-groups.md`): Inputs · Outputs · Methods ·
      Properties · Templates · CSS variables, explicit `kind` per row, groups in the TOC. "Properties" is a sixth group
      added by the main session for read-only state (`isOpen`, `ref.result`, …) – owner may veto. Browser check open.
- [x] PrimeNG → @flxgde/ui migration command (owner request 2026-11-27, done 2026-11-27): converts a PrimeNG project "as well as
      possible", shaped like Angular's own migrations – an `ng generate @flxgde/ui:primeng-migration` schematic (see
      `node_modules/@angular/core/schematics/collection.json`, e.g. `signal-input-migration`) with `--path`.
      Rewrites imports / module imports, selectors and inputs / outputs from the `docs/MIGRATION.md` mapping
      (ideally generated from one machine-readable mapping), `pTemplate` → our template directives, the theme setup;
      everything it cannot convert gets a `// TODO(flxg-migration): …` comment plus a summary report. Planned
      2026-11-27 (`docs/plans/primeng-migration.md`); open questions: separate package (`@flxgde/ui-migrate`) vs. inside
      `@flxgde/ui` (would need `@angular-devkit/schematics` – no runtime dependency, but check), how far to go with
      TS code (e.g. `MessageService` → `FxToast`, `node.expanded` → `expandedKeys`), test against a real app copy
- [ ] **Late TODO** – Claude skill `fx-ui` (owner 2026-11-27): installable with one command, knows the docs. Owner
      leans towards the Claude Code plugin marketplace (this GitHub repo as marketplace, `/plugin install fx-ui`);
      alternative: an `ng g @flxgde/ui:ai-config` schematic like Angular's `ai-config`
      (`node_modules/@schematics/angular/ai-config`). Decided: SKILL.md stays short (rules + workflow) and reads the
      installed, version-matched docs in `node_modules/@flxgde/ui/resources` (best-practices, components, guides)
      instead of copying them.
- [ ] Migration: rewrite `MessageService.add` calls to `FxToast` (v1 only adds TODOs, owner 2026-11-27)
- [x] (2026-11-27, `docs/plans/migration-unknown-inputs.md`) Migration: generic TODO for inputs / outputs of migrated elements that @flxgde/ui does not have (input table
      generated from the library at build time; today the build reports them as NG8002) – owner 2026-11-27
- [ ] Agent docs MCP server as a separate package (`@flxgde/ui-mcp`, stdio, `@modelcontextprotocol/sdk` like `ng mcp`)
      with tools named after Angular's: `get_best_practices`, `list_components`, `get_component_docs`,
      `search_documentation`, `find_examples`; reads the installed, version-matched markdown files and stays inside
      the package boundary

## Showcase examples as full files ✅

Plan: `docs/plans/showcase-examples.md` (owner decision 2026-11-26: implement after M7). Every demo becomes one
self-contained `pages/<page>/examples/<name>.example.ts`; the code tab loads and shows exactly that file.

- [x] Step 1 – infrastructure + `button` as reference page
- [x] Step 2 – form pages (input … forms integration)
- [x] Step 3 – display and layout pages (tag … block-ui)
- [x] Step 4 – overlay pages (toast … menu)
- [x] Step 5 – table page
- [x] Step 6 – wrap-up + browser check (every page group checked in the browser after its step)

## Docs search ✅

- [x] Showcase search (gigamenu, `Ctrl/Cmd+K`, `/`, sidebar button) over pages, sections and API members – see
      `docs/plans/docs-search.md` and ARCHITECTURE.md → Docs search
- [x] One import per component (owner request 2026-11-26, done: 15 entry points have `FX_*` + `Fx*Module`): e.g. the table needs ~20 separate imports today. Offer a
      bundle per entry point like PrimeNG's `TableModule`. **Owner decision: both** – array constant
      (`imports: [FX_TABLE]`) and `NgModule` (`FxTableModule`). Plan: `docs/plans/component-bundles.md`. Applies to every entry point
      with more than one directive/component (table, tabs, stepper, dialog, menu, …); update examples and MIGRATION.
- [ ] Row-level jump for API hits (currently the API section)
- [x] Page header import line (owner 2026-11-27, done 2026-11-27, `docs/plans/inplace.md`): show only the bundle import, e.g.
      `import { FX_TABLE } from '@flxgde/ui/table'` (plain symbol for entry points without a bundle), instead of every
      symbol; a click reveals the full list of single imports. Build it with the planned **Inplace** component
      (`fx-inplace`, M7 "later") – Inplace first, then use it in `ScPage`.
- [x] Markdown per docs page like primeng.dev (`/llms.txt`, `/llms/components/<page>.md`, "Copy as Markdown" in the
      page header) – owner request 2026-11-27, plan `docs/plans/llms-docs.md`, done 2026-11-27 (browser check open)

## Known limitations

- `fxInput` uses `fxSize` instead of `size` (native `size` attribute on `<input>`).
- Severity colors are fixed to six intents; custom intents need a CSS override of an existing one.
