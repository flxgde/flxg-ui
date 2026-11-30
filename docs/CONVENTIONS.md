# Conventions

Enforced by ESLint and Prettier where possible (`npm run lint`; `npm run format` fixes formatting). Everything else is reviewed by hand.

## Language

**English everywhere:** code, identifiers, comments, JSDoc examples, docs (`*.md`) and all showcase texts,
demo data included. The only exception are examples that demonstrate localization
(e.g. `provideFxUi({ labels: { close: 'Schließen' } })`). Built-in UI texts are English defaults in
`FX_DEFAULT_CONFIG.labels` and can be translated by consumers.

## Files

- **One Angular class per file.** Sub-components and directives get their own file
  (`card.ts`, `card-header.ts`, `card-footer.ts`).
- **Max 150 lines per `.ts` file** (blank lines and comments excluded, lint-enforced). Split before you hit it.
- **Templates:** inline only up to ~15 lines, otherwise `<name>.html` next to the class.
- **Class maps** (variants, sizes …) live in `<name>.styles.ts` as exported literal strings
  (`BUTTON_VARIANTS`), so the component file only contains logic.
- Naming follows the Angular style guide without type suffixes: `radio-group.ts`, `FxRadioGroup`.
- Small shared types get their own file (`button-variant.ts`) and are re-exported from the entry `index.ts`.

## Library layout

```
projects/ui/
  src/lib/            core: types, config, form-control, id   → @flxgde/ui
  private/            internal building blocks               → @flxgde/ui/private (no stability guarantee)
  styles/theme.css    tokens + Tailwind mapping               → @flxgde/ui/theme.css
  <component>/
    ng-package.json   { "lib": { "entryFile": "index.ts" } }
    index.ts          public exports of the entry point
    <component>.ts / .html / .styles.ts / .spec.ts
```

## Angular

- Standalone, `ChangeDetectionStrategy.OnPush`, zoneless-safe (no reliance on zone.js).
- **Signals only:** `input()`, `model()`, `output()`, `computed()`, `viewChild()`, `contentChildren()`.
  No `@Input`/`@Output`/`@HostBinding`/`@HostListener`/`@ViewChild` (lint error). Use `host: {}`.
- Boolean inputs use `transform: booleanAttribute` so `<fx-x disabled>` works.
- `NgModule` is allowed only for the bundle modules (`<entry>.module.ts`, see the checklist); everything else stays
  standalone.
- Selectors: components `fx-…`, directives `fx…`. Attribute components on native elements
  (`button[fxButton]`) are allowed when it keeps native behavior.
- Prefer native elements for semantics and keyboard support (native checkbox/radio, `role="switch"` button).
- IDs via `injectId('prefix')`; a11y attributes (`aria-*`) are part of the component's contract.
- Form controls extend `FxFormControl<T>` (see ARCHITECTURE.md).
- **Output names:** events in the past tense (`selected`, `closed`, `removed`, `toggled`, `expanded`); model pairs
  as `<name>Change` via `model()`; a request to the parent that the child cannot fulfil itself (closing a popover it
  does not own) is `closeRequested`. If the past-tense name collides with an input of the same name, use
  `<noun>Selected` (`nodeSelected`). Public names mapped from PrimeNG (`nodeSelect`, `nodeExpand`, `valueChange`, …)
  stay as they are – the rule applies to new outputs and internal building blocks.
- Every public class/input gets a short JSDoc, components a usage example and their CSS variables.

## Styling

- Tailwind utilities only, written as **literal** strings (no `'bg-' + color`).
- Colors/sizes come from tokens (`bg-fx-primary`, `h-(--fx-control-height)`), never hard-coded palette colors.
- Component knobs: `var(--fx-<component>-<prop>, <token>)`, documented in JSDoc and on the showcase page.
- Don't set public `--fx-*` variables on component hosts – that would block overrides from ancestors.

## Showcase

```
projects/showcase/src/app/
  shared/             ScPage, ScDemo, ScApi (import SC_DOC from './shared')
  layout/             app shell parts (sidebar)
  pages/<name>/       <name>-page.ts, <name>-page.html, <name>-page.api.ts, examples/<demo>.example.ts
  navigation.ts       sidebar entries      app.routes.ts   routes
```

`*.api.ts` holds the API rows, the template only the demos.

**Every live demo is one example file** `pages/<page>/examples/<name>.example.ts` (class `<Page><Name>Example`,
selector `sc-<page>-<name>-example`). The page renders it and the demo's code tab shows exactly that file:

```html
<sc-demo title="Basic" example="tabs/basic"><sc-tabs-basic-example /></sc-demo>
```

- Self-contained: own data, only `@angular/*`, `@flxgde/ui` (root: `injectFxConfig`, `provideFxUi`, types) and `@flxgde/ui/*` imports (never `../../shared` or page files) –
  copy, paste, runs. Duplicated data is fine.
- Standalone, OnPush, **inline `template`** (the file must be complete; the "inline up to ~15 lines" rule does not
  apply), signals for state. The 150-line rule applies – shrink data or generate it with `Array.from`.
- One class per file, **except** the content component of a dialog example (same file, scoped to `*.example.ts`).
- The preview wrapper applies `display: contents` to the example host, so an example must not rely on its own host
  layout (put layout classes on elements inside the template).
- The files are copied as assets (`examples/<page>/<name>.example.ts`, one `angular.json` asset entry per page) and fetched when the `TS` tab is opened (`ScExampleSource`).
  `scripts/check-examples.mjs` (part of the search index script) fails on an `example="…"` without file and on an
  unreferenced example file.
- No hand-written code excerpts any more. The `code` input (`ScCode` objects split by language) remains only for
  `codeOnly` snippets (configuration, install steps, CSS) and demos without a live preview.

Showcase rules decided with the owner:

- No grouping or tagging of demos by difficulty (no basic / intermediate / advanced). The table of contents is a
  flat list in page order.
- Demos show either the live preview or the code (tabs), never both at once.
- Examples are complete and copyable, following angular.dev's style – e.g. the Signal Forms
  example shows imports, a data `interface`, the typed model `signal<SignupData>({ … })` (one property per line),
  the `form()` schema and the submit handler. Preview and code are the same file.
- Every form-related control is shown with all four integrations on the "Forms integration" page
  (signals, template-driven, reactive, Signal Forms).

Layout and API conventions (docs layout milestone):

- **Breakpoints** (Tailwind defaults, no custom ones): phone `< md` (768 px) – the sidebar is an off-canvas drawer
  (`fx-drawer`, opened from a sticky top bar, closes on navigation), main padding `px-4`, TOC hidden, API rows are
  stacked cards; laptop `md`–`2xl`, TOC from `xl`; wide `>= 2xl` (1536 px) – content max width grows in steps (`2xl` 96rem, `min-[120rem]` 120rem for >= 1920 px,
  `min-[160rem]` 160rem for >= 2560 px; arbitrary breakpoints, no custom theme breakpoints).
- **Split view:** on `2xl` a demo with code shows preview and code side by side (decided with `matchMedia`, so the
  Preview tab disappears and only the code-language tabs remain); below `2xl` it uses tabs. Set `[split]="false"` on
  demos whose preview needs the full width (tables, wide toolbars); they keep the tab layout.
- **Page tabs "Examples | API":** `ScPage` shows them automatically when the page contains an `sc-api`; the state is
  the query param `?tab=api` (the tabs are links). Pages without API show no tabs. The TOC lists the sections of
  the active tab.
- **`[toc]="false"`** on `sc-page` drops the table of contents (pages that need the width, e.g. the theme designer).
- **API rows** (`*.api.ts`): every row has a required `kind` (`input`, `output`, `method`, `property`, `template`,
  `css`). `sc-api` groups the rows in that order under the headings Inputs, Outputs, Methods, Properties,
  Templates, CSS variables (empty groups are hidden); directive/sub-component inputs are `input`, service calls
  `method`, read-only state, signals and provider contracts `property`, components and `ng-template`s used inside a
  template `template`. The shape of the `name` decides the badge – `[x]` input, `(x)` output, `[(x)]` model,
  `x()` method, `--x` css; type `Slot` gives a slot badge, a function type (`(…) => T`, except predicates returning
  `boolean`) a method badge; anything else has none. Backticks in `description` render as inline code. Keep
  descriptions to one sentence.

The docs search index is generated from the `*.api.ts` files and page templates by
`scripts/build-search-index.mjs`; give demos and `sc-api` blocks meaningful titles and member descriptions, they are
what users search for.

`ScPage` builds the "on this page" table of contents from all `<sc-demo>` and `<sc-api>` blocks automatically,
in page order; an `sc-api` lists its groups as indented sub-entries (`ScSection.subsections`). New section types extend `ScSection` and provide themselves under that token.

## Checklist: new component

1. Entry point folder in `projects/ui/<name>/` (see layout above) – no registration needed, ng-packagr finds it.
2. Implementation following the rules above, JSDoc with example + CSS variables. Export explicitly from `index.ts` (no
   `export *`); building blocks that other entry points need go to `@flxgde/ui/private`, types in public signatures stay public.
3. Tests per `docs/TESTING.md` (only if there is logic).
4. If the entry point has more than one template-facing declarable, add `<entry>.module.ts` with the readonly array
   `FX_<ENTRY>` and `Fx<Entry>Module` (only components, directives and pipes users put in templates; no internal
   building blocks, services or tokens) and export it from `index.ts`. Examples use the array when it replaces
   three or more imports; list it in the page's `symbols`.
5. Showcase page + entry in `navigation.ts` and `app.routes.ts`.
6. Row in `docs/MIGRATION.md`, tick it off in `docs/ROADMAP.md`.
7. `npm run lint && npm test && npm run build`.
