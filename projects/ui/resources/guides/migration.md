# Automatic PrimeNG migration

`ng generate @flxgde/ui:primeng-migration` converts a PrimeNG 21 project to @flxgde/ui as far as it can and leaves a `TODO(flxg-migration): …` comment wherever it cannot decide. The schematic ships inside the package, so install `@flxgde/ui` (and `@angular/cdk`, Tailwind CSS 4) first, commit your work, then run it.

```bash
npm i @flxgde/ui @angular/cdk
ng g @flxgde/ui:primeng-migration --path src/app
```

Options: `--path` (directory or single `.ts` / `.html` file, relative to the workspace root; default `./`), `--insert-todos` (default `true`; `--no-insert-todos` rewrites without comments), `--report` (default `true`; `--no-report` skips `flxg-migration-report.md`), `--dry-run` (list what would change).

## What it converts

- Imports from `primeng/*` become `@flxgde/ui/*` imports (module bundles such as `FX_TABLE`, `FxButton`), also in `imports` / `exports` arrays of components and NgModules; types such as `MenuItem` become `FxMenuItem` and `TreeNode` becomes `FxTreeNode`.
- Templates (`.html` files and inline `template:` strings): elements (`p-card` → `fx-card`), attribute directives (`pInputText` → `fxInput`, `pTooltip` → `fxTooltip`), inputs and outputs (`(onHide)` → `(hidden)`, `[model]` → `[items]`), static values (`size="small"` → `size="sm"`, `severity="error"` → `danger`) and `pTemplate="x"` / `#x` templates inside a PrimeNG host (`fxCardFooter`, `fxTableRow`, `fxTreeNode`, …).
- `providePrimeNG(...)` becomes `provideFxUi()`, the global stylesheet gets `@import '@flxgde/ui/theme.css'` (plus the Tailwind `@source` lines).

## What becomes a TODO

Anything without a safe equivalent: `MessageService`, `ConfirmationService`, `DialogService` injections and calls (the TODO names the replacement snippet), removed modules (`ToastModule`, `ConfirmDialogModule`, `DynamicDialogModule`), inputs that need a manual change (`[style]` of a dialog, `[binary]` of a checkbox, `selectionMode="range"`), templates that are referenced elsewhere, `p-button`, `p-radiobutton`, symbols without a mapping, and templates the tool could not parse. Find all of them with:

```bash
grep -rn "TODO(flxg-migration)" src
```

`flxg-migration-report.md` in the workspace root lists the changed files (rewrites per kind), every open TODO with file and line, and warnings (a `templateUrl` outside `--path`, syntax errors, skipped inline templates, a theme import that could not be added). It is overwritten by every run and not written when a run changed nothing and no TODO is open.

Bindings on a migrated `fx-*` element that the @flxgde/ui element does not have (and that are not native attributes, events or directives) get one TODO listing them (`` `[showMenu]` has no @flxgde/ui equivalent on `<fx-table-filter>` ``); the binding stays, remove it. Attribute directives on native elements are not checked.

## Good to know

- Re-running is safe: a second run changes no source file. Fix the TODOs, delete the comments, run again for the rest.
- Both libraries coexist, so migrate folder by folder (`--path src/app/orders`) and keep PrimeNG until the last import is gone. `providePrimeNG` stays (with a TODO) while any `primeng/*` import remains in the workspace.
- Elements inside `i18n` messages are not renamed (the message id depends on the tag names); the host gets a TODO. ICU messages and `<!-- i18n -->` blocks are not detected.
- The Angular CLI runs prettier on every file a schematic writes when prettier is installed, so migrated files come out prettier-formatted. Add the files to `.prettierignore` to opt out.
- The mapping follows `docs/MIGRATION.md` (the per-component pages list the same rows); PrimeNG class names in `styleClass` do not carry over.
