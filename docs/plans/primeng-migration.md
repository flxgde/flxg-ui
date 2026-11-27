# PrimeNG → @flxg/ui migration command: implementation plan

Status: planned 2026-11-27, owner decisions taken 2026-11-27 (see "Decisions"). Written for an implementing agent
(`milestone-implementer`, one step per run). Read `CLAUDE.md`, `docs/CONVENTIONS.md`, `docs/TESTING.md`,
`docs/ARCHITECTURE.md` and `docs/plans/M3.md` ("How to work" applies: steps in order, one commit per step, only the
listed tests, each test must fail without its feature, stop and report instead of guessing).

## Goal

`ng generate @flxg/ui:primeng-migration --path src/app` converts a PrimeNG 21 project "as well as possible" to
@flxg/ui. Everything it cannot convert safely gets a `TODO(flxg-migration): …` comment at the spot, and the run ends
with a summary report (counts per file, list of TODOs). The run is idempotent: a second run changes nothing.

Both libraries can coexist (MIGRATION.md), so the migration may stop at any component and leave PrimeNG in place.

## Reference: how Angular does it (checked in `node_modules`, 2026-11-27)

- `@angular/core/schematics/collection.json` – `ng generate` migrations such as `signal-input-migration`
  (`schema.json` with `path` default `./`, `x-prompt`, `bestEffortMode`, `insertTodos`).
- `@angular/cdk` ships its schematics **inside the main package**: `"schematics": "./schematics/collection.json"` in
  `package.json`, `schematics/package.json` with `{ "type": "commonjs" }`. At runtime it `require`s
  `@angular-devkit/schematics`, `@angular-devkit/core`, `@schematics/angular/utility` and `typescript` **without
  declaring them** – the Angular CLI of the consumer app provides them.
- `@angular/cdk/schematics/ng-update/data/*` – renames as typed data tables (`element-selectors`, `input-names`
  with `limitedTo: { elements, attributes }`, `output-names`, `class-names`, `symbol-removal`, …). Our mapping
  follows that shape.

## Proposed architecture (subject to the open questions)

- `projects/ui/schematics/` next to the entry points, **not** an entry point (no `ng-package.json` there):
  - `collection.json` – one schematic `primeng-migration` (alias `primeng`), `factory` + `schema`.
  - `primeng-migration/index.ts` – the `Rule`; `schema.json` – `path` (default `./`, `x-prompt`), `insertTodos`
    (default `true`).
  - `primeng-migration/mapping/*.ts` – data tables, one file per kind (max 150 lines per file):
    `modules.ts` (NgModule/class → bundle + entry point), `symbols.ts` (other TS symbols: `MenuItem` →
    `FxMenuItem`, `TreeNode` → `FxTreeNode`, services), `elements.ts` (`p-tag` → `fx-tag`), `attributes.ts`
    (`pInputText` → `fxInput`, `pTooltip` → `fxTooltip`), `inputs.ts` / `outputs.ts` (with `limitedTo`),
    `templates.ts` (`pTemplate="footer"` inside `p-card` → `fxCardFooter`), `values.ts` (`size="small"` →
    `size="sm"`, `severity="error"` → `"danger"`), `todos.ts` (known non-convertible patterns with their TODO text).
  - `primeng-migration/ts/*.ts`, `primeng-migration/template/*.ts` – rewriters; `report.ts`.
  - `tsconfig.schematics.json` – CommonJS, `outDir: ../../dist/ui/schematics`, excluded from `tsconfig.lib.json`.
- Build: `build:ui` runs `tsc -p projects/ui/schematics/tsconfig.schematics.json` after `ng build ui` and copies
  `collection.json` + `schema.json` + `package.json` (`{"type":"commonjs"}`). `projects/ui/package.json` gets
  `"schematics": "./schematics/collection.json"`.
- Templates are parsed with `@angular/compiler` (`parseTemplate` with `preserveWhitespaces` and source spans) – it is
  installed in every Angular app, so no new dependency. The package is ESM only (`"type": "module"`) while the
  schematics are CommonJS, so load it with a real dynamic `import()` (not transpiled to `require`; Angular's own
  schematics use a `loadEsmModule` helper for this). Edits are applied as text replacements at source spans via
  `UpdateRecorder`, never by printing the AST (keeps the user's formatting).
- TS is parsed with `typescript` (from the CLI); edits again via `UpdateRecorder`.
- Tests: `projects/ui/schematics/**/*.spec.ts` with `SchematicTestRunner` + `HostTree` from
  `@angular-devkit/schematics/testing`, run by plain Vitest in Node (`vitest.schematics.config.ts`), added to
  `npm test`; excluded from `ng test ui` (its `include: **/*.spec.ts`).
- MIGRATION.md stays the human doc; a check (`scripts/check-migration-mapping.mjs`, part of `npm run lint`) verifies
  that every `@flxg/ui` symbol in the mapping is exported by the built library and every PrimeNG module listed in
  MIGRATION.md has a mapping row (or an explicit `todos.ts` entry).

## Steps

### Step 1 – Infrastructure + no-op schematic

- `collection.json`, `schema.json`, `index.ts` that walks `*.ts` / `*.html` under `path` (skip `node_modules`,
  `dist`) and logs "0 files changed"; build and package wiring as above; `vitest.schematics.config.ts`; `npm test`
  runs it.
- Verify by hand: `npm run build:ui`, then in a scratch Angular app
  `npm i <abs path>/dist/ui && ng g @flxg/ui:primeng-migration` runs and prints the report.
- Tests: one – the schematic runs on a `HostTree` with one file and leaves it unchanged. Sample app skeleton +
  golden-file spec (decision 4).
- Docs: ARCHITECTURE.md → "Migration schematic" (why inside the package, why `@angular/compiler`).

### Step 2 – Mapping data + consistency check (done)

Implemented in `projects/ui/schematics/primeng-migration/mapping/` (`types.ts` documents the shape) and
`scripts/check-migration-mapping.mjs` (builds the schematics into a temp dir, checks exports via the TypeScript
program, selectors/members via source scan, `todo` ids, and the coverage of MIGRATION.md; part of `npm run lint`).

- Fill the mapping tables from MIGRATION.md (all component rows, module table, inputs/outputs/value renames listed
  there). Verify PrimeNG names against primeng.dev v21 where MIGRATION.md is unsure.
- `scripts/check-migration-mapping.mjs` as described; add to `npm run lint`.
- Tests: none for data; the check script is the test (it must fail when a row points to a missing export).
- Known limits of the check: `hasMember` searches the whole entry point (a member of any component in it counts,
  not only the target element); values (`values.ts`) are only checked for todo ids, not against the library's
  accepted values; the MIGRATION.md coverage reads only the first column (PrimeNG side), not the target column.
  Todo ids that no row uses fail the check. PrimeNG 21 has no `OrgChartNode` (checked in the
  `primeng@21.1.10` typings, the chart takes `TreeNode`), so there is no row for it.

### Step 3 – TypeScript: imports and `imports: [...]` (done)

Implemented in `projects/ui/schematics/primeng-migration/ts/` (`migrate-ts.ts` computes edits, `index.ts` applies them via `UpdateRecorder`; adjacent edits are merged first because the recorder drops text inserted at the border of a removed range). Services (`MessageService` …) keep their import; their TODOs come from `ts/service-calls.ts` (Step 7); `primeng/config` is left to Step 6.

- `import { ButtonModule } from 'primeng/button'` → `import { FxButton } from '@flxg/ui/button'` (bundle for
  multi-declarable entry points: `FX_TABLE`); merge with existing `@flxg/ui/*` imports; drop the PrimeNG import when
  it becomes empty.
- Rewrite identifiers in `@Component({ imports })` and `@NgModule({ imports, exports })` arrays (standalone →
  `FX_*` array, NgModule → `Fx*Module`).
- Type-only symbols (`MenuItem`, `TreeNode`, …) → our types; unknown PrimeNG symbols stay and get a TODO.
- Tests: standalone component, NgModule, mixed import line, unknown symbol → TODO, idempotency.

### Step 4 – Templates: elements, attributes, inputs, outputs, values (done)

Implemented in `projects/ui/schematics/primeng-migration/template/` (`migrate-template.ts` parses and walks, `element-edits.ts` renames per element, `match.ts` applies `limitedTo`, `todo-comment.ts` writes/dedupes `<!-- TODO(flxg-migration): … -->`, `load-compiler.ts` is the ESM `import()` helper) and `ts/inline-templates.ts` / `ts/migrate-inline.ts` (inline `template:` strings, offsets shifted by the literal start). `index.ts` is now async; `.ts` files run before `.html` files because the breadcrumb TODO (kept in `migrate-ts.ts`, regex on the template text) needs the unmigrated template.

- External `templateUrl` files and inline `template:` strings (offsets inside the TS string).
- Rename elements (incl. closing tags), attribute directives, inputs / outputs in all binding forms (`x`, `[x]`,
  `(x)`, `[(x)]`), static values from `values.ts`. Only on elements the mapping row is `limitedTo`.
- Our `ariaLabel` inputs are declared with `alias: 'aria-label'`, so the mapped template name is `aria-label`:
  the rewriter must emit `ariaLabel="x"` → `aria-label="x"` and `[ariaLabel]="x"` → `[aria-label]="x"` (no
  `[attr.aria-label]`, it is a real input). `p-avatar` is the exception (`ariaLabel` → `alt`).
- `styleClass` → `class` is a generic row (static and bound form); the `MenuItem` TODO (`menuitem-breadcrumb`) is
  emitted only in files that also use `p-breadcrumb`; `severity="help|contrast"` rows only report a TODO.
- Tests: one per binding form, a `limitedTo` case (no rename on a foreign element), inline template, idempotency.

### Step 5 – Templates: structural patterns and TODOs

- **Must cover before the migration is usable:** Step 4 leaves the TODOs of _element_ rows (`<p-toast />`, `<p-button>`, `<p-confirmdialog>`, …, rows with `todo`) and `styleClass` on elements whose row has `replaceWith: null` untouched. Without them the elements stay `<p-…>` with no hint.

- `pTemplate="x"` / `#x` templates → our template directives per host (card footer, table header/body, …).
- Patterns from `todos.ts` get a TODO comment above the element, e.g. `<p-blockui [target]>` (needs wrapping),
  `<p-radiobutton>` groups (need `fx-radio-group`), `<p-tabView>` old API, `[style]="{ width }"` on dialogs.
- Tests: card footer, table header/body, one TODO pattern each for wrapping and old API.

### Step 6 – Theme and providers (done)

Implemented in `projects/ui/schematics/primeng-migration/theme/` (`migrate-theme.ts` orchestrates after the `.ts` loop, `provider-edits.ts` rewrites `providePrimeNG`, `remaining.ts` decides whether any `primeng/*` import is left under `path`, `stylesheet.ts` reads `angular.json` via `workspaces.readWorkspace` and edits the global stylesheets of the `build` targets of projects overlapping `path`).

- Remaining `primeng/*` imports (anything except a `primeng/config` import of only `providePrimeNG`): `provideFxUi()` is added next to `providePrimeNG(...)` (array element) with a TODO to remove it later. None left: `providePrimeNG(...)` becomes `provideFxUi()` (TODO listing the dropped options), the `primeng/config` import goes, `@primeuix|@primeng/themes` imports get a TODO pointing to the presets. `provideFxUi` is imported from `@flxg/ui` (merged into an existing import).
- Stylesheet: `@import '@flxg/ui/theme.css';` plus an optional-preset TODO comment; with `@import 'tailwindcss'` present, also the two `@source` lines (path relative to the stylesheet), without it a TODO comment. Skips `node_modules` entries, `inject: false`, non css/scss; idempotent via the theme import. Only runs when the run saw `primeng` in a `.ts` file. No `angular.json` or no `styles`: warning in the log (the Step 8 report should list it).

- Review fixes (decision 10 and findings): "primeng left" is computed over every `.ts` of the workspace (not `node_modules` / root `dist` / `.angular`), also counting `export … from 'primeng/…'` and `import('primeng/…')`; only files under `path` are edited. When replacing, only calls inside an array are rewritten (first → `provideFxUi()`, further calls and calls next to an existing `provideFxUi()` are dropped via `ts/array-edits`); calls outside an array (`importProvidersFrom(providePrimeNG())`) and plain references (`const f = providePrimeNG`) get a "by hand" TODO and keep the `primeng/config` import. Theme preset imports (`preset-imports.ts`) are removed when their names are used nowhere else, the TODO at `provideFxUi()` names the preset module. Stylesheet: a missing `;` after `@import 'tailwindcss'` is inserted, `.sass` / `.less` global styles give their own warning, the gate also opens for `<p-` in a `.html` under `path`. Provider helpers live in `provider-lookup.ts`.

- `providePrimeNG({ theme })` in `app.config.ts` → `provideFxUi()` (keep `providePrimeNG` while PrimeNG imports
  remain, add a TODO to remove it at the end); add `@import '@flxg/ui/theme.css'` (+ chosen preset) to the global
  stylesheet from `angular.json`; leave `primeicons`.
- Tests: app config with and without remaining PrimeNG usages; stylesheet import added once.

### Step 7 – TODOs for service calls (decision 3) (done)

- Calls of `MessageService.add`, `ConfirmationService.confirm`, `DialogService.open` and injections of these
  services (constructor or `inject()`) get a TODO with the target snippet from MIGRATION.md (e.g.
  `private readonly toast = inject(FxToast)` field + `this.toast.success(summary, detail)`: call-site snippets must be
  valid in a method, `inject()` there throws NG0203); the code itself stays unchanged.
- Review fixes: removed modules (`ToastModule`, `DynamicDialogModule`, `ConfirmDialogModule`) have their own TODO ids
  (no service text); `DynamicDialogRef` members `FxDialogRef` lacks (`onClose` …) get a TODO on the member access;
  receivers are seen through `as` / `satisfies` / `!` / union types / local aliases; `{ provide: MessageService }`
  providers get the "not needed" TODO. Known and kept: one TODO per line (several services/calls on one line share
  the comment block above that line).
- Tests: one TODO per service, constructor injection and `inject()`.

### Step 8 – Report, docs, real-app trial (done)

- Report: files changed, rewrites per kind, TODOs per file (also written to `flxg-migration-report.md` in the
  workspace root). Written whenever something changed **or TODOs are open** (a run without changes still refreshes
  the report while TODOs remain; only a run without changes and without open TODOs writes nothing).
- Docs: MIGRATION.md "Automatic migration" section at the top, README, ROADMAP; `resources/guides/migration.md`
  for the agent docs.
- Complete the sample app (decision 4) with every MIGRATION.md row, review the golden output by hand, record the
  remaining TODOs in this plan and fix the top findings in the mapping. Hand-check once: `npm pack` the built
  library into a scratch Angular app and run `ng g @flxg/ui:primeng-migration` there.

### Fix commit after Step 8 – review findings F1, F2, decisions 12 and 13 (done)

- **F1** (`ts/edit.ts`, `ts/todo-anchor.ts`): `hasTodoAbove` counts only the contiguous block of `//` comment lines directly
  above the TODO line (a second identical call below a migrated one gets its own TODO on re-run). TODOs for
  properties inside a decorator (`imports`, `providers`, `template:`, `templateUrl` ...) are anchored at the start of
  the **decorator** (`todoAnchor`), so after prettier splits a one-line decorator the TODO is still directly above it
  and the re-run finds it. Consequence (golden files): such TODOs now sit above `@Component({` instead of above the property.
- **F2** (`template/references.ts`): a template with a same-named `let-` variable skips only its children; its own
  bindings (`[ngTemplateOutlet]`, `*ngFor` right side, outputs) still count as references.
- **D12** (`mapping/outputs.ts`, `PropertyMapping.todoWithEvent`): `(onChange)` of select, multiselect, selectbutton,
  checkbox, toggleswitch, listbox and `(onSelect)` of the datepicker become `(valueChange)` (all have a `value` model,
  checked in projects/ui); the TODO (`change-event-value`, `change-event-checked`, `select-event-date`) is added when
  the handler uses `$event` in any form (also passed whole, not only `$event.`: the shape changes either way).
- **D13** (`mapping/template-context.ts`, `template/context-edits.ts`, `template/variable-uses.ts`): in the `body` template
  of `p-treetable` (converted in this run or already `fxTreeTableRow`) `let-rowNode` → `let-row`, `let-rowData="rowData"` →
  `let-node="node"` (an existing `let-x="node"` is reused), reads renamed on the parsed expression ASTs
  (nested `let-`, `@for`, `@if as`, `@let` shadow; `{ rowData }` shorthand handled). TODOs: `rowNode.level` (1-based
  now), `.parent` / `.visible`, `columns`, other context keys, and a name clash (`row` / `node` already used).
  Report kind `contexts`.
- Open: `$event` TODO text of `p-select` mentions `itemValue` of p-multiselect (shared text).

### Second fix commit after Step 8 – review of 72a5abe (done)

- **Context variables** (`template/variable-uses.ts`, `declared-names.ts`, `context-edits.ts`): uses are deduplicated by start
  offset (a two-way `[(ngModel)]="rowData.name"` was renamed twice); `declaredNames` collects every name declared at any
  depth (nested `let-`, `*ngFor let x`, `@for` item / context variables, `@if as`, `@let`), a rename whose target is declared
  there gets the "already used" TODO instead; members are also recorded for `?.` and `['x']` reads (`rowNode?.level`);
  the `$implicit` variable is treated as the row node whatever its name (`let-r` becomes `let-row`, TODOs for `.level` /
  `.parent`). `<tr [ttRow]>` / `[ttSelectableRow]` in the body gets a TODO (`rowDirectives` of the context mapping).
- **Outputs / TODO texts** (`mapping/todos.ts`, `outputs.ts`): all `valueChange` TODOs and the MIGRATION.md rows of
  checkbox, toggleswitch, select, multiselect, selectbutton, listbox, datepicker, slider say that `(valueChange)` also
  fires on programmatic writes (the PrimeNG `onChange` only on user interaction); slider `(onChange)` gets
  `change-event-slider` (`{ event, value }` vs the value); the checkbox text is neutral about `$event.checked`.
- **`ts/edit.ts`:** `todoEdit` compares queued TODO lines exactly instead of `includes` (prefix collision).

## Decisions (owner, 2026-11-27 – do not change without asking)

1. **Location: inside `@flxg/ui`** (like `@angular/cdk`). Owner asked whether this grows the package: the npm
   tarball grows by the compiled schematics (some 10 KB), app bundles do not – the schematics are no entry point and
   are only loaded by the CLI in Node. Keep it that way: nothing under `projects/ui/schematics` may be imported from
   library code.
2. **Template parser: `@angular/compiler`** (`parseTemplate`, dynamic `import()`).
3. **TS scope v1: imports + `imports` arrays + types + providers**; service calls (`MessageService`,
   `ConfirmationService`, `DialogService`) get a TODO with the target snippet. Step 7 shrinks to "TODOs for service
   calls"; rewriting `MessageService.add` is a later ROADMAP item.
4. **Trial on a small sample app in this repo** instead of the consumer app. Decided by the main session (simplest
   option): `projects/ui/schematics/primeng-migration/testing/sample-app/` holds plain source files of a small
   PrimeNG 21 app (standalone component + one NgModule, external and inline templates, table, card with footer,
   toast via `MessageService`, dialog, `app.config.ts` with `providePrimeNG`, `styles.css`). PrimeNG is **not**
   installed – the files are fixtures. A spec runs the migration on them and compares with
   `testing/sample-app.migrated/` (golden files, regenerated with `UPDATE_GOLDEN=1`). The sample grows with each step
   (Step 1 adds the skeleton, every later step adds the patterns it handles). Step 8 replaces the real-app trial.

## Decisions after Step 2 (owner, 2026-11-27)

5. **Legacy names are dropped:** `p-tabView`, `p-sidebar`, `p-inputSwitch`, `p-overlayPanel` do not exist in
   PrimeNG 21 – remove their element rows from the mapping and their rows / mentions from MIGRATION.md.
6. **`MenuItem` → `FxMenuItem` everywhere**, plus a TODO in files that also use `p-breadcrumb` (check
   `FxBreadcrumbItem`). No context rule.
7. **`ToastModule`, `ConfirmDialogModule`, `DynamicDialogModule` are removed from `imports`** with a TODO
   (`<p-toast>` / `<p-confirmDialog>` can go, `provideFxUi()` is enough) – as built in Step 2.
8. **`styleClass` → `class`** on every mapped element (generic input row); **`SelectItem` gets a TODO**.
9. (main session) The MIGRATION.md row for `p-organizationChart` `selectionKeys` / `collapsedKeys` is corrected to
   PrimeNG 21 (`selection`); values stay limited to the elements in MIGRATION.md (Step 2 as built).

## Decisions after Step 6 (owner, 2026-11-27)

10. **Unused theme preset imports are removed:** when `providePrimeNG(...)` is replaced, an import from
    `@primeuix/themes/*` / `@primeng/themes/*` that is no longer used goes away; the TODO at `provideFxUi()` names the
    former preset so a @flxg/ui preset (relief / soft / sharp) can be picked.
11. (main session) The Angular CLI runs prettier on every file a schematic writes when prettier is installed in the
    workspace (`@angular/cli/src/command-builder/schematics-command-module.js`, no flag to turn it off). Document it
    in Step 8 (MIGRATION.md): migrated files come out prettier-formatted; `.prettierignore` opts out.

## Decisions after Step 8 (owner, 2026-11-27)

12. **`(onChange)` / `(onSelect)` are renamed + TODO:** `(onChange)` on select, multiselect, selectbutton, checkbox,
    toggleswitch, listbox becomes our value output (`(valueChange)` or whatever the component really emits – check
    each in projects/ui), `(onSelect)` on the datepicker likewise; when the handler expression uses `$event.` (e.g.
    `$event.value`, `$event.checked`) a TODO explains the new `$event` shape.
13. **TreeTable context is rewritten:** in `p-treetable` templates `let-rowNode` / `let-rowData="rowData"` become our
    context variables (`let-row` … – check `fx-tree-table`'s template context), and their uses inside that template
    are renamed (expression identifiers resolved per template scope, not text replace). What cannot be mapped gets a
    TODO.
14. **Generic check of unknown inputs is later** (ROADMAP): inputs without a mapping row and without an equivalent
    (e.g. `[showMenu]` on p-columnFilter) stay as they are; the build reports them (NG8002).

## Open questions

- **Step 8 – findings** (sample app: every MIGRATION.md component row has a usage, golden output reviewed by hand; the packed library was run in a scratch workspace, see below):
  - **Fixed in Step 8:** `#node let-node` of `p-tree`, `p-treeselect`, `p-organization-chart` was reported as "referenced elsewhere" because the template's own `let-node` variable matched the textual reference check (every tree template got a TODO); templates that declare a same-named `let-` variable are now skipped. `#content` of `p-step-panel` (the real place in PrimeNG 21) was only handled directly under `p-stepper`; `p-step-panel` is a host now. `[value]` of `p-tableCheckbox` → `[row]`, `[rowNode]` of `p-treetable-toggler` → `[row]`; `scrollable` of `p-table` gets a TODO (there is no such input). `npm pack` dropped `schematics/package.json` (ng-packagr writes `**/package.json` to `dist/ui/.npmignore`), so the CLI loaded the CommonJS schematics as ES modules ("exports is not defined"): `scripts/build-schematics.mjs` appends `!schematics/package.json`. Re-runs were not idempotent once the CLI's prettier had reformatted a file (a TODO written above a one-line decorator / array ended up away from its construct and was added again): an identical TODO anywhere in the 20 lines above (up to a blank line) now counts as present.
  - **Resolved (decision 12, fix commit), `(onChange)` of the select family** (`p-select`, `p-multiselect`, `p-selectbutton`, `p-checkbox`, `p-toggleswitch`, `p-listbox`, `p-datepicker` `onSelect`, ...) is neither mapped nor TODO'd (MIGRATION.md only documents slider and the table filter example); `$event.value` then fails to compile (`Property 'value' does not exist on type 'Event'`). Needs a decision: `(onChange)="f($event.value)"` → `(valueChange)="f($event)"` where the control has a `value` model, otherwise a TODO.
  - **Resolved (decision 13, fix commit), `p-treetable` template context:** `let-rowNode` / `let-rowData="rowData"` become `let-row` (`row.node`, `row.node.data`); the `fxTreeTableRow` template is converted but its context variables and the `[row]="rowNode"` binding are not (compile errors `Property 'rowData' does not exist on type 'FxTreeTableRowContext'`). Template rows have no TODO field yet.
  - **Open, inputs without counterpart that are not TODO'd:** `[showMenu]` of `p-columnFilter` (outside the multiselect filter template), `[style]` etc. of other elements; the compile error names them. A generic "unknown input of a mapped element" check would need the component API of `@flxg/ui` (not available to the schematic).
  - **Open, fixture limits:** the sample app is not compilable (PrimeNG is not installed, a few types are loose); it checks the rewrites, not a build. Remaining TODOs per construct are in `testing/sample-app.migrated/flxg-migration-report.md`.
  - **Hand check (2026-11-27):** `npm pack` of `dist/ui` extracted into `node_modules/@flxg/ui` of a hand-built workspace in the scratchpad (angular.json + package.json, `node_modules` = symlinks to this repo's), `CI=1 npx ng g @flxg/ui:primeng-migration --path src/app` on a copy of the sample app: 11 files changed, report written, files prettier-formatted by the CLI, second run changes no source file. `ng build` of the result fails only where expected: missing `primeng/*` modules (kept imports with TODOs, PrimeNG is not installed there), constructor injections of PrimeNG services, removed inputs (`popup`, `inline`, `fullScreen`), `severity="help"`, `op.toggle($event)` / `menu.toggle($event)`, `ref.onClose`, plus the open items above and fixture errors. `ng new` was not tried (needs the network).

- **Step 5, done:** element rows with `todo` get their TODO above the element (also when renamed, e.g. `p-checkbox`); the generic `styleClass` → `class` row now covers every element row, including `replaceWith: null` ones (`p-button`). `<ng-template pTemplate="x">` / `#x` directly inside a host of `templates.ts` get the directive (`directive` kind: attribute swapped, stays `ng-template`; `container` kind: becomes `<div fxX>`; with `let-` variables or without a closing tag only a TODO). A `pTemplate` name of a known host without a row (`p-table` `summary`) gets a TODO. Only static `pTemplate="x"` and plain `#x` are matched. i18n children stay untouched. The input/attribute TODO patterns of `todos.ts` (blockui `[target]`, dialog `[style]`, `pTab`, ...) were already emitted by the Step 4 rows; no extra pattern engine was needed.
- **Step 5, review fixes:** a `#x` that is referenced elsewhere (any template expression incl. `*ngTemplateOutlet`, blocks, `@let`, defer triggers, or `'x'` in a `viewChild` / `viewChildren` / `contentChild` / `contentChildren` / `@ViewChild…` call of a `.ts` file that holds the template inline or via `templateUrl`) is kept with a TODO; the check is textual (identifier in the expression source, so a same-named component property also counts). `ng-template` with `i18n` gets a TODO instead of being converted. Nested real `<ng-template>`s are a new scope (the outer host is no longer visible), structural wrappers (`*ngIf`) stay transparent. Of two templates with the same name in one host only the first (document order, also across `@if` branches) is converted, the others get a TODO; already converted ones count, so reruns are stable. Element TODOs are now only emitted when relevant: p-dialog / p-drawer / p-treetable / p-iconfield only through their input rows (`[style]` of p-drawer now uses `drawer-style`), p-checkbox only with `binary`, p-datepicker only with `selectionMode`, p-columnFilter only with a direct `pTemplate="filter"` / `#filter` child (`ElementMapping.todoWhenTemplate`). New TODOs: a template inside a wrapper element of a host (nearest host up to the next `<ng-template>`), `pTemplate` on a non-`ng-template` element inside a host, and a plain `#x` whose name PrimeNG hosts know (names of the template rows plus `unmappedTemplates`: `summary`, `paginatorleft`, `paginatorright`) but that has no row on this host, consistent with `pTemplate="x"`. Open: other unmapped PrimeNG template names are only reported for `pTemplate`, not for `#x`; a `#x` referenced from a parent component's query is not seen.
- **Step 4, TODOs of input/output/value/attribute rows are emitted already** (e.g. `[style]` on `p-dialog`, `severity="help"`), as HTML comments above the element (inline templates: directly before it when the element does not start its line or the literal is quoted). TODOs of _element_ rows (`p-button` → `button-label`, `p-toast`, …) and `pTemplate` are left to Step 5.
- **Step 4, inline templates with escape sequences** (`\n`, `\'`) or `${}` substitutions are not parsed; a TODO is put above `template:` when they contain `<p-`.
- **Step 4, rename conflicts:** if the target name already exists on the element (`styleClass` + `class`, `ariaLabel` + `aria-label`) nothing is renamed and a TODO is added.
- **Step 4, review fixes:** descendants of an element with `i18n` are not renamed (the message id depends on tag names), a TODO goes above the host. Templates with syntax errors get a TODO (top of the `.html` file, above `template:`) and a log warning, only when they contain `<p-`. Bound single string literals (`[size]="'small'"`) follow the value rows; other expressions are not touched. Static values written with HTML entities get a TODO. A `templateUrl` outside `path` or not `.html` gets a TODO and a warning. `path` may name a single `.ts` / `.html` file. `node_modules` is skipped anywhere, `dist` / `.angular` at the workspace root or directly under `path`.
- **Step 4, open (ICU):** ICU messages (`{count, plural, …}`) and `<!-- i18n -->` comment blocks are not detected, elements inside them are renamed. Also open: `i18n-*` attributes and `@i18n` blocks are ignored.

- **Step 3, formatting of rebuilt imports:** a `primeng/*` import line that is only partly migrated is rewritten on one line (`import { A, B } from '…'`), multi-line formatting is lost (run prettier afterwards).
- **Step 3, dropped modules used outside decorators:** `ToastModule` etc. are only removed when every reference is a direct element of a decorator `imports` / `exports` array; otherwise the import stays untouched (no TODO yet).
- **Step 3, review fixes:** references are resolved with a TypeScript checker on a single-file program (`noResolve`), so shadowing locals are left alone. `export { X }` of a PrimeNG symbol keeps the import and gets a TODO; `import * as P from 'primeng/…'` and `export … from 'primeng/…'` only get a TODO. Removed array elements take only their comma with them (comments stay); TODOs of single-line decorators go above the decorator line; the file's line ending (CRLF/LF) is kept. Open: `import Foo from 'primeng/…'` (default only) is still ignored silently.
- **Step 3, import order:** new `@flxg/ui/*` imports are inserted where the first migrated `primeng/*` import was, not sorted.

## Resolved questions of Step 2

- **Step 2, PrimeNG 21 has no `primeng/tabview`, `primeng/sidebar`, `primeng/inputswitch`, `primeng/overlaypanel`**
  (checked in the `primeng@21.1.10` tarball, `types/`). MIGRATION.md still lists them. The mapping keeps element
  rows for `p-tabView`, `p-sidebar`, `p-inputSwitch`, `p-overlayPanel` (apps may still carry old templates) but no
  module rows. Drop them from MIGRATION.md or keep them as legacy?
- **Step 2, `p-organizationChart` `selectionKeys` / `collapsedKeys`** (MIGRATION.md) do not exist in PrimeNG 21.1.10
  (inputs: `value`, `selectionMode`, `collapsible`, `preserveSpace`, `selection`). No mapping row; the MIGRATION.md
  row is probably written for a newer PrimeNG.
- **Step 2, `MenuItem`** maps to `FxMenuItem`; inside `<p-breadcrumb [model]>` it should be `FxBreadcrumbItem`
  (MIGRATION.md: "same fields plus `ariaLabel`"). Needs a context rule in Step 3 or a TODO. Nested `items`,
  `routerLink` etc. of PrimeNG's `MenuItem` are not covered by `FxMenuItem`.
- **Step 2, `SelectItem`** (`primeng/api`) has no mapping (MIGRATION.md is silent; `FxOptionItem` may fit).
- **Step 2, `styleClass`** (`[styleClass]` → `class`) is not mapped: MIGRATION.md only says "put `class` on the
  element", and PrimeNG class names (`p-button-danger`) do not carry over. Add a generic row?
- **Step 2, `ToastModule`, `ConfirmDialogModule`, `DynamicDialogModule`** are dropped from `imports` (`bundle: null`)
  with a TODO, because the library has no template element for them. Confirm that dropping is wanted.
- **Step 2, values** `severity="error"` → `danger` and `size="small"` → `sm` are limited to the elements named in
  MIGRATION.md (message, tag, overlay badge / select family, avatar). `p-button` is not in the list because its
  conversion is a TODO (Step 5).
