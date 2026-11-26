# One import per component (array + NgModule): implementation plan

Status: decided (2026-11-26), not started. Written for `milestone-implementer`. Read `CLAUDE.md`,
`docs/CONVENTIONS.md`, `docs/TESTING.md`; check how `@angular/cdk` ships its modules next to standalone directives
(e.g. `node_modules/@angular/cdk/fesm2022/menu.mjs` → `CdkMenuModule`, `table` → `CdkTableModule`) before writing.

## Goal (owner request 2026-11-26)

Today a page using the table imports ~20 symbols. PrimeNG apps import one `TableModule`. Every entry point with more
than one template-facing directive/component gets **both**:

- a **readonly array constant** for standalone components – `export const FX_TABLE = [FxTable, FxColumn, …] as const;`
  used as `imports: [FX_TABLE]` (Angular accepts nested arrays in `imports`);
- an **`NgModule`** – `@NgModule({ imports: [...FX_TABLE], exports: [...FX_TABLE] }) export class FxTableModule {}`
  (eases the PrimeNG migration: `TableModule` → `FxTableModule`).

## Decisions (owner, 2026-11-26)

- Both array and NgModule (owner decision). The individual standalone classes stay exported – nothing breaks.
- Naming: `FX_<ENTRY>` (SCREAMING_SNAKE of the entry point: `FX_TABLE`, `FX_TABS`, `FX_STEPPER`, `FX_DIALOG`,
  `FX_MENU`, …) and `Fx<Entry>Module`. One file per entry point, e.g. `table/table.module.ts` holding both (the array
  constant and the module class – "one class per file" still holds, the constant is not a class).
- Content: only template-facing declarables (components, directives, pipes) of that entry point. Services, types,
  tokens and functions are not part of it. Building blocks that are internal stay out.
- Entry points with a single declarable (e.g. `button` → `FxButton`) get **no** bundle – one import is already one
  import. List the entry points that get one in the step report.
- `NgModule` is the only decorator class besides components/directives – CONVENTIONS ("signals only, no `@Input`")
  is unaffected; mention the exception in CONVENTIONS.

## Steps

1. **Bundles for all multi-declarable entry points** (array + module in `<entry>.module.ts`, exported from the entry
   index). One behaviour test for one bundle (e.g. a test host that imports only `FX_TABS` / only `FxTabsModule` and
   renders a tab set) – the others are the same pattern, no per-entry tests.
2. **Showcase + docs:** examples use the bundle where it replaces ≥ 3 imports (keep single imports elsewhere);
   API pages list the bundle in `symbols`; MIGRATION column "@flxg/ui" mentions `FxTableModule` / `FX_TABLE` for
   PrimeNG module rows; CONVENTIONS new-component checklist: "add the entry to `<entry>.module.ts` if the entry
   point has more than one declarable"; agent docs/best practices: prefer `FX_*` arrays in standalone components,
   modules for NgModule-based apps.

## Open questions (fill in while implementing)

- `FX_TABLE` already existed as the table's injection token; renamed it to `FX_TABLE_API` so the bundle gets the
  planned name. Similarly the field bundle is `FX_FIELDS` / `FxFieldsModule` because the root core exports an
  `FX_FIELD` token. Confirm or choose other names.
- `datepicker` (`FxDatePicker`, `FxCalendar`) got no bundle: independent controls, rarely used together.
- Table bundle excludes internal blocks (paginator, filter panel/toggle/field, column/date/options filter);
  `FxListbox` bundle excludes `FxOptionList`.
