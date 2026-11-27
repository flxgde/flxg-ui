# Migration: TODO for unknown inputs and outputs: implementation plan

Status: done 2026-11-27 (reviewed, fix commit 1f2d15a). One step (plus a review fix commit). Read `CLAUDE.md`, `docs/CONVENTIONS.md`,
`docs/TESTING.md`, `docs/ARCHITECTURE.md` (→ Migration schematic) and `docs/plans/primeng-migration.md` (all
decisions there still apply, especially idempotency, the i18n skip rule, TODO dedup and the report).

ROADMAP item: "Migration: generic TODO for inputs / outputs of migrated elements that @flxg/ui does not have (input
table generated from the library at build time; today the build reports them as NG8002)". Owner decision 14 in the
migration plan made this a later item; the owner picked it now (2026-11-27).

## Goal

After the element / attribute rewrite, every binding on a migrated element (`fx-*` element or `fx*` attribute
directive that came from a PrimeNG row) whose name is neither an input / output of the @flxg/ui target nor a native
DOM attribute / event nor already covered by a mapping row with a TODO gets one TODO above the element:
"`[showMenu]` has no @flxg/ui equivalent on `<fx-table-filter>` – remove it or check docs/MIGRATION.md". Bindings stay
unchanged (no deletion).

## Design (main session, simplest option)

- **API table generated at build time:** a script (`scripts/build-schematic-api.mjs`, run by
  `scripts/build-schematics.mjs` before tsc, output `projects/ui/schematics/primeng-migration/mapping/fx-api.generated.ts`,
  committed and checked for freshness by `npm run lint` like other generated files – or gitignored and always
  generated; pick what fits the existing scripts) reads the library with the TypeScript compiler API (as
  `scripts/check-migration-mapping.mjs` already does): for every `@Component` / `@Directive` its selector(s),
  `input()` / `model()` / `output()` names incl. aliases (`model` → also `<name>Change`), `hostDirectives` inputs /
  outputs that are exposed. Reuse code of the check script where possible.
- **Which elements:** only elements / attributes that the migration renamed in this run (or that already carry the
  `fx-` target name of a mapping row – keeps re-runs idempotent and finds leftovers). Plain native elements are
  never checked.
- **What counts as known:** target inputs / outputs from the table; host directives the target applies; native
  attributes and events (`class`, `style`, `id`, `aria-*`, `data-*`, `role`, `tabindex`, `title`, `[attr.*]`,
  `[class.*]`, `[style.*]`, DOM events like `(click)`, `(keydown.*)`); structural / template directives
  (`*ngIf`, `*ngFor`, `@`-blocks are not attributes); forms directives (`ngModel`, `formControlName`,
  `formControl`, `formField`, `(ngModelChange)`, `name` with ngModel); `#ref`; `let-*`; and any attribute that is the
  selector of another directive imported in the component (best effort: skip names starting with an uppercase /
  known Angular directive list – keep it simple and document the limits).
- **One TODO per element** listing all unknown names; dedup and idempotency as elsewhere; report counts them.

## Tasks

- Generator + table + freshness check; unit test for the generator on a tiny fixture component (aliases, model,
  hostDirectives).
- Template check in the rewriter; specs: unknown input gets a TODO, known input / native attr / forms directive /
  aria / attr binding do not, aliased input (`aria-label`) is known, model `xChange` is known, one TODO for several
  unknowns, idempotent (run twice), i18n skip rule respected.
- Sample app: add a few realistic unknown inputs (e.g. `[showMenu]` on p-columnFilter, `[scrollable]`-like leftovers
  that have no row), regenerate + hand-review the golden files and the report. Repeat the real CLI run in tmp/sample
  (its own angular.json, `CI=1`).
- Docs: MIGRATION.md "Automatic migration" section, ARCHITECTURE (generated API table), plan; ROADMAP is the main
  session's.

## Open questions

- Attribute directives on native elements (`<input fxInput [x]>`) are not checked (native properties would give
  false positives); only `fx-*` elements. Is that enough, or should a native-property list be added?
- Review fix: elements with an element-row TODO are checked too; names that TODO text mentions in backticks are left out
  (union over all rows of the target, so re-runs stay stable). Directive names are an explicit list plus the generated
  `fxDirectives` map (attribute selectors with their inputs); the generator throws on forms it cannot read.
- Generated table is committed (`fx-api.generated.ts`, max-lines off for `*.generated.ts`); stale = lint failure.
- The `[(x)]` two-way form is checked as input `x` only (the `xChange` output of a model is not needed for that).
