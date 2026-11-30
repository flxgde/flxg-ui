# Public API cut before 0.1.0: implementation plan

Status: steps 1-3 done. Written for `milestone-implementer`, one step per run. "How to work" of `docs/plans/M3.md`
applies (steps in order, one commit per step, stop and report instead of guessing). Runs **before**
`docs/plans/release-0.1.md` (its step 0 renames `@flxg/ui` → `@flxgde/ui`; this plan keeps the current name).

## Decisions (owner, 2026-11-30)

- **`@flxg/ui/private`** – like `@angular/cdk/private`: every building block that another entry point needs but that
  is not documented API moves into a new secondary entry point `projects/ui/private` (`@flxg/ui/private`). It is
  documented as "internal, no stability guarantee, do not import". Barrels export **explicitly** (no `export *`);
  what nobody outside its entry point needs is no longer exported. The core `@flxg/ui` keeps only public API.
- **Table template-mode directives are official API** (`FxSortable`, `FxTableSortIcon`, `FxSelectableRow`,
  `FxTableCheckbox`, `FxTableHeaderCheckbox`, `FxCellEditor`, `FxCellInput`, `FxCellOutput`, `FxColumnEditor`,
  `FxEditableCell`, `FxReorderableColumn`, `FxRowToggler`, `FxTableFilter`, …): they stay exported and get rows on
  the table API page.

## What is public (the rule)

Public = what a consumer writes: component / directive classes and selectors, their `*Module` and `FX_*` import
arrays, services they inject (`FxDialog`, `FxToast`, `FxConfirm`, …), `provideFxUi` and its config types, the
documented helper functions (`fxEquals`, `optionLabel`, `optionValue`, `optionDisabled`, `filterOptions`, …) and
**every type that appears in a public signature** (inputs, outputs, models, method parameters/returns, injected
service APIs, template contexts). Everything else is internal.

Baseline (analysis 2026-11-30 from `dist/ui/types/*.d.ts` + grep): 358 exports; core 59 (12 documented, 40 internal
used by other entry points, 7 unused); `table` 97 (17 documented, 13 template directives used by demos, ~58 used by
nobody outside the table); `listbox` 29 (3 documented, 12 internal used by Select/MultiSelect, 13 unused); `tree` 16
(4 documented, 10 internal used by TreeSelect/TreeTable). The implementer re-derives the lists; do not trust these
numbers blindly.

**Checks to add** (in `npm run lint`, as `scripts/check-public-api.mjs`, run after the library build or on the
sources – pick what is reliable and fast):

1. no `export *` in any `projects/ui/**/index.ts` / `public-api.ts`;
2. no public `.d.ts` of a non-private entry point references a non-exported declaration (the `FxSortClick` case:
   a `declare interface X` without `export` used in an exported signature) – scan `dist/ui/types/flxg-ui*.d.ts`
   except `flxg-ui-private.d.ts`, if run after the build; otherwise use the TypeScript compiler API;
3. nothing in `projects/showcase` imports `@flxg/ui/private` (the showcase uses public API only, like a consumer).
   Exceptions only with a comment in the check (e.g. none expected).

## Step 1 – `@flxg/ui/private` with the core building blocks

- Create the entry point `projects/ui/private` (`ng-package.json`, `index.ts`, mirror an existing secondary entry
  point). Move the internal files of `projects/ui/src/lib` there (form control base + value accessor, `injectId`,
  `injectNgControlState`, overlay/leave helpers and constants, focusable, format, dev-warn, id-fragment, path,
  item-size, selection helpers, tree + tree-check helpers, status icon, severity vars, `injectFxConfig`?, …).
  Decide per symbol with the rule above; when a public type needs an internal type, the type is public.
- Dependency direction: `@flxg/ui/private` may import `@flxg/ui` (public core: config, types); the public core must
  **not** import `@flxg/ui/private` (ng-packagr would get a cycle). If a public core function needs an internal
  helper, the helper stays in the core but unexported, or both move – report the case.
- Switch all imports in `projects/ui/**` (and specs) to `@flxg/ui/private` where needed. `projects/ui/src/public-api.ts`
  exports explicitly.
- `tsconfig` paths: check whether `@flxg/ui/*` already resolves new entry points (it does for the others – verify).
- Scripts that enumerate entry points must skip `private`: `build-schematic-api.mjs`, `build-agent-docs.mjs`,
  `check-migration-mapping.mjs`, `check-examples.mjs`, `showcase-sources.mjs`, `search-index-parse.mjs`,
  `check-theme-tokens.mjs`, `check-contrast.mjs` – check each, change only where it lists entry points.
- Add check 1 + 3 of "Checks to add" now (check 2 in step 3).

## Step 1b – Review fixes of step 1 (before step 2)

Owner decisions 2026-11-30: `getPath` becomes **public** in the core (documented helper next to `optionLabel` /
`optionValue`, same dot paths); `FX_DEFAULT_CONFIG` stays **not public**. Main session (per ARCHITECTURE "Package
layout", which always named `FxFormControl` and `injectId` as core API, and CONVENTIONS "Form controls extend
`FxFormControl<T>`"): the form-control base is **public**.

- `getPath`: export from `projects/ui/src/public-api.ts`, delete `projects/ui/private/path.ts` (+ its spec moves back
  or is merged into the core spec), private/table/tree-table import it from `@flxg/ui`.
- Public core again: `FxFormControl`, `provideFxValueAccessor`, `injectId`. The core cannot import private, so the
  files they need move back into `projects/ui/src/lib` (e.g. `field.ts` with `FX_FIELD_CONTROL` / `FxField` /
  `isEmptyValue`, `ng-control-state.ts`, `id.ts`) – exported from the core **only** if they are in a public signature
  (`FxFormControl` implements `FxField` → `FxField` is public as a type; `FX_FIELD_CONTROL` is what `fx-field` /
  float label inject – public if a custom control must provide it, else unexported core). Private re-exports nothing
  of it; other entry points import these from `@flxg/ui`.
- Types in public signatures become public **types** of the core: `FxFlatNode` (`treeKeyAction` in `@flxg/ui/tree`),
  `FxCheckState` (`FxTreeTableRow.checkState`). Move the type declarations to the core (private's `tree.ts` /
  `tree-check.ts` import them from `@flxg/ui`).
- Specs `dialog/inline-dialog.spec.ts`, `drawer/drawer.spec.ts`: read the close label via
  `TestBed.inject(FX_CONFIG).labels.close` instead of a relative import from `../src/lib/config`.
- `scripts/check-public-api.mjs`: check 1 regex also catches `export type * from` and `export*from`
  (`/^\s*export(\s+type)?\s*\*/`); print how many barrels were skipped while `ENFORCE_SECONDARY_BARRELS` exists.
- Docs paths that are wrong now (`ARCHITECTURE.md` ~181 `projects/ui/src/lib/form-control.ts`, ~28/34; CONVENTIONS
  library layout) – fix the paths now, the full docs update stays in step 3.

## Step 2 – Secondary entry points: explicit barrels, internals to private

- Every `projects/ui/<name>/index.ts`: explicit export list of the public API (rule above).
- Internal building blocks that other entry points need move into `@flxg/ui/private` (subfolders per origin, e.g.
  `private/listbox/`, `private/tree/`, `private/table/` – keep the file names): e.g. `FxDropdown`, `FxDropdownTrigger`,
  `FxDropdownControl`, `FxOptionsControl`, `FxOptionList`, option builders (`buildEntries`, `flattenEntries`),
  dropdown styles; tree key handling / selection helpers used by TreeSelect / TreeTable; table style constants used
  by TreeTable. A public entry point then imports them from `@flxg/ui/private` (e.g. `FxListbox` from the private
  option list). Keep public directives that users put into templates (`FxOptionTemplate`, `FxOptionGroupTemplate`,
  `FxTreeNodeTemplate`) public, in their entry point.
- Table: public = config/template components, the template-mode directives (owner decision), events, state, column,
  context types and everything in their signatures (`FxSortMeta`, `FxFilterMatchMode`, …). The layer classes
  (`FxTableSource` … `FxTableScroll`), filter field components, pure sort/filter/page functions and style constants
  become unexported or private.
- Unused exports (nobody outside the file/entry point) lose `export` from the barrel (the symbol may stay exported
  from its file for specs).

## Decisions after step 2 (owner, 2026-11-30)

- **Bundle budget:** the showcase initial budget (`angular.json`, `maximumWarning` 500 kB) goes to **520 kB** with a
  comment: since step 1b the public form-control base in the core pulls `@angular/forms` into the initial chunk via
  `import { provideFxUi } from '@flxg/ui'` (+42 kB raw / +8 kB transfer, measured by the step 2 review).
- **Base classes stay exported, marked internal:** the `FxTable` layer chain (`FxTableSource` … `FxTableScroll`),
  `FxDropdownControl`, `FxOptionsControl`, `FxOptionList`, `FxOption`, `FxTemplateDialog` (+ hooks/config) stay
  exported because public components extend or embed them. Their JSDoc says e.g. "Base class of `FxTable` – not for
  direct use, may change in any release." ARCHITECTURE ("Public API") names this exception. Composition instead of
  inheritance stays a ROADMAP TODO.
- **Renames:** `SliderThumb` → `FxSliderThumb`, `TimelineClasses` → `FxTimelineClasses` (update MIGRATION / API pages
  if they mention them).

## Step 3 – Docs, API pages, check 2

- Table API page (`projects/showcase/src/app/pages/table/*.api.ts`): rows for the template-mode directives (selector,
  inputs/outputs), short "Template mode" section if missing.
- `docs/ARCHITECTURE.md`: new section "Public API and `@flxg/ui/private`" (rule, direction, checks); remove the
  "Building block, not part of the documented API" wording where the symbol is now private (the entry point says it).
  `projects/ui/README.md`: one line that `@flxg/ui/private` is internal.
- `docs/MIGRATION.md`: nothing should point at a now-private symbol – grep and fix.
- `docs/CONVENTIONS.md` (new-component checklist): "export explicitly from `index.ts`; internals for other entry points
  go to `@flxg/ui/private`".
- Add check 2 of "Checks to add". It must flag the datepicker leak found in the step 2 review:
  `dist/ui/types/flxg-ui-datepicker.d.ts` declares ~50 non-exported `declare const` (style strings) because
  `datepicker.ts:54` exposes `protected readonly styles = styles` (a namespace import of `datepicker.styles.ts`) – fix
  it (explicit type or only the needed class strings), then the check must pass.
- Wording on exported symbols that still says "Building block, not part of the documented API" / "not exported":
  `datepicker/datepicker-inputs.ts:20`, `table/table-edit-cell.ts:1`, `src/lib/field.ts:9`, the listbox classes
  (`option.ts`, `options-control.ts`, `dropdown-control.ts`, `option-list.ts`) – use the base-class wording above or
  describe them as public.
- `tree/tree.ts`: restore the JSDoc lost in step 2 before `setExpanded` ("Writes the persistent model, or the
  temporary filter map while a filter is active.").
- Re-run the export analysis and put the new numbers into "Result" below.

## Result

Step 3 done (2026-11-30). Export count per entry point, counted from `dist/ui/types/flxg-ui*.d.ts` (names in the
`export {}` clauses); baseline before the cut: 358 exports in total.

Public total **286** (+ 67 in `@flxg/ui/private`, internal): core 36 (baseline 59), table 58 (97), listbox 15 (29),
tree 8 (16), dialog 14, stepper 12, tabs 11, timeline 11, tree-table 11, datepicker 10, field 10, menu 7, card 5,
drawer 5, inplace 5, panel 5, select 5, toast 5, then 4 or fewer each (badge, divider, organization-chart, popover, radio,
slider 4; select-button, tree-select 3; the rest 1-2).

Check 2 is in `scripts/check-public-api.mjs`: it reads `dist/ui/types/flxg-ui*.d.ts` (not `-private`), collects top-level
`declare` names and the names in `export {}` / `export declare`, and fails on a declared name that is not exported or on
an import from `@flxg/ui/private`. Without `dist/ui/types` lint prints "skipped"; `npm run build:ui` runs it with
`--require-types` right after `ng build ui`. It flagged the datepicker leak (42 `declare const` in the stale dist, 31 after
fixing `datepicker.ts`, the rest from `calendar.ts` / `calendar-day-grid.ts`, which exposed the same namespace import);
all three now expose `{ ...styles }` or single class strings, the check passes.

Wording / API page: the angular.json budget has no comment (the build scripts parse it as strict JSON), the reason is in
ARCHITECTURE "Public API and `@flxg/ui/private`". Table API page: rows for `ng-template[fxCellInput]` / `[fxCellOutput]`
added, `fx-table-sort-icon` got its `order` input (all other template-mode directives already had rows; the page has a
"Template mode" section). MIGRATION and README mention no private symbol.

## Open questions

(Implementer: add questions here instead of guessing.)

- Step 1b done: `FX_FIELD_CONTROL`, `FxField`, `isEmptyValue`, `FxNgControlState` / `injectNgControlState` are public core exports because they sit in the signature or the providers of `FxFormControl` / `fx-field`. Owner may want to narrow them (e.g. `isEmptyValue`) in step 2; no d.ts of a public entry point references `@flxg/ui/private`.

- Step 1: `getPath` exists twice. The public `optionLabel` / `fxEquals` need it and the public core must not import
  `@flxg/ui/private`, so `src/lib/path.ts` stays in the core (not exported) and `private/path.ts` is a 9-line copy for
  table / tree-table. Alternative: export `getPath` from the core. Kept the copy to keep the core API small.
- Step 1: `FX_DEFAULT_CONFIG` is no longer exported (only two specs read it); they import `../src/lib/config`
  directly. Say if it should be public instead (apps may want the default labels).
- Step 1: `FxField` / `FX_FIELD_CONTROL` / `FxFormControl` are private although public classes `implements` / `extends`
  them (the generated `.d.ts` will reference `@flxg/ui/private`). Check 2 (step 3) must allow references to private
  declarations, only non-exported ones fail.
- Step 1: `scripts/check-public-api.mjs` only enforces check 1 on `src/public-api.ts` and `private/index.ts` for now;
  the secondary barrels still have `export *` (~170 lines). Step 2 sets `ENFORCE_SECONDARY_BARRELS = true`.

- Step 2 done (rule applied strictly: a symbol is public when it appears in a public d.ts, incl. `extends` chains and
  protected members, because a public d.ts must neither reference `@flxg/ui/private` nor a non-exported declaration;
  verified on `dist/ui/types` after the build). Consequences that differ from the plan text:
  - **Table layer classes stay exported** (`FxTableSource` … `FxTableScroll`, plus `FxTableTemplate`, `FxTableEditing`,
    `FxTableColumnOrder`, `FxEditCell`): `FxTable` extends the chain, so they are in its `.d.ts`. Unexporting or moving
    them would only work by flattening the inheritance chain (a refactor, not part of this step).
  - **Listbox keeps `FxDropdownControl`, `FxOptionsControl`, `FxOptionList`, `FxOption`** public (Select / MultiSelect /
    Listbox extend or embed them). Moved to private: `buildEntries`, `flattenEntries`, `FxDropdown`, `FxDropdownTrigger`,
    dropdown styles. The entry types `FxOptionItem`, `FxOptionGroupItem`, `FxOptionEntry` moved to the **core** (they are
    in `FxSelect`'s protected members and private `buildEntries` needs them without importing `@flxg/ui/listbox`).
  - `FxTreeSelection` / `FxTreeSelectionMode` moved to the core (private tree helpers need them), the tree entry point
    re-exports them. `treeTemplateFor` is generic now (structural, no import of `@flxg/ui/tree`).
  - `FxTemplateDialog`, `FxTemplateDialogHooks`, `FxTemplateDialogConfig` stay exported from `@flxg/ui/dialog`
    ("internal helper", but `fx-drawer` uses it and it needs `FxDialogRef`, so it cannot move to private without a cycle).
    Alternative: move `FxDialogRef` + the dialog helpers to private (`FxDialogRef` would then appear in public d.ts).
  - The entry point `@flxg/ui/scrolling` (one function, `keepIndexInView`) is gone; it lives in `@flxg/ui/private`.
    `@flxg/ui/checkbox` / `input` no longer export their style constants (private).
  - Types that were already in public signatures but not exported are exported now (`FxDividerType`, `FxMessageVariant`,
    `FxStepperContext`, `SliderThumb`, `FxDateToken`, `FxTabsContext`, …) – a leftover of the old `export *` barrels
    that skipped some files. `SliderThumb` and `TimelineClasses` have unprefixed names; rename before 0.1.0?
  - Core symbols: `FX_FIELD_CONTROL`, `FxField`, `isEmptyValue`, `FxNgControlState`, `injectNgControlState` – see the
    report of the run (decision per symbol).
