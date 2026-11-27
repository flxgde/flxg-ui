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

### Step 2 – Mapping data + consistency check

- Fill the mapping tables from MIGRATION.md (all component rows, module table, inputs/outputs/value renames listed
  there). Verify PrimeNG names against primeng.dev v21 where MIGRATION.md is unsure.
- `scripts/check-migration-mapping.mjs` as described; add to `npm run lint`.
- Tests: none for data; the check script is the test (it must fail when a row points to a missing export).

### Step 3 – TypeScript: imports and `imports: [...]`

- `import { ButtonModule } from 'primeng/button'` → `import { FxButton } from '@flxg/ui/button'` (bundle for
  multi-declarable entry points: `FX_TABLE`); merge with existing `@flxg/ui/*` imports; drop the PrimeNG import when
  it becomes empty.
- Rewrite identifiers in `@Component({ imports })` and `@NgModule({ imports, exports })` arrays (standalone →
  `FX_*` array, NgModule → `Fx*Module`).
- Type-only symbols (`MenuItem`, `TreeNode`, …) → our types; unknown PrimeNG symbols stay and get a TODO.
- Tests: standalone component, NgModule, mixed import line, unknown symbol → TODO, idempotency.

### Step 4 – Templates: elements, attributes, inputs, outputs, values

- External `templateUrl` files and inline `template:` strings (offsets inside the TS string).
- Rename elements (incl. closing tags), attribute directives, inputs / outputs in all binding forms (`x`, `[x]`,
  `(x)`, `[(x)]`), static values from `values.ts`. Only on elements the mapping row is `limitedTo`.
- Tests: one per binding form, a `limitedTo` case (no rename on a foreign element), inline template, idempotency.

### Step 5 – Templates: structural patterns and TODOs

- `pTemplate="x"` / `#x` templates → our template directives per host (card footer, table header/body, …).
- Patterns from `todos.ts` get a TODO comment above the element, e.g. `<p-blockui [target]>` (needs wrapping),
  `<p-radiobutton>` groups (need `fx-radio-group`), `<p-tabView>` old API, `[style]="{ width }"` on dialogs.
- Tests: card footer, table header/body, one TODO pattern each for wrapping and old API.

### Step 6 – Theme and providers

- `providePrimeNG({ theme })` in `app.config.ts` → `provideFxUi()` (keep `providePrimeNG` while PrimeNG imports
  remain, add a TODO to remove it at the end); add `@import '@flxg/ui/theme.css'` (+ chosen preset) to the global
  stylesheet from `angular.json`; leave `primeicons`.
- Tests: app config with and without remaining PrimeNG usages; stylesheet import added once.

### Step 7 – TODOs for service calls (decision 3)

- Calls of `MessageService.add`, `ConfirmationService.confirm`, `DialogService.open` and injections of these
  services (constructor or `inject()`) get a TODO with the target snippet from MIGRATION.md (e.g.
  `inject(FxToast).success(summary, detail)`); the code itself stays unchanged.
- Tests: one TODO per service, constructor injection and `inject()`.

### Step 8 – Report, docs, real-app trial

- Report: files changed, rewrites per kind, TODOs per file (also written to `flxg-migration-report.md` in the
  workspace root).
- Docs: MIGRATION.md "Automatic migration" section at the top, README, ROADMAP; `resources/guides/migration.md`
  for the agent docs.
- Complete the sample app (decision 4) with every MIGRATION.md row, review the golden output by hand, record the
  remaining TODOs in this plan and fix the top findings in the mapping. Hand-check once: `npm pack` the built
  library into a scratch Angular app and run `ng g @flxg/ui:primeng-migration` there.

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

## Open questions

- (fill in while implementing)
