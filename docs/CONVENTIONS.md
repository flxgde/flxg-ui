# Conventions

Enforced by ESLint where possible (`npm run lint`). Everything else is reviewed by hand.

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
  src/lib/            core: types, config, form-control, id   → @flxg/ui
  styles/theme.css    tokens + Tailwind mapping               → @flxg/ui/theme.css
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
- Selectors: components `fx-…`, directives `fx…`. Attribute components on native elements
  (`button[fxButton]`) are allowed when it keeps native behavior.
- Prefer native elements for semantics and keyboard support (native checkbox/radio, `role="switch"` button).
- IDs via `injectId('prefix')`; a11y attributes (`aria-*`) are part of the component's contract.
- Form controls extend `FxFormControl<T>` (see ARCHITECTURE.md).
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
  pages/<name>/       <name>-page.ts, <name>-page.html, <name>-page.examples.ts
  navigation.ts       sidebar entries      app.routes.ts   routes
```

`*.examples.ts` holds code snippets and API rows, the template only the demos.

Code snippets are typed `ScCode` objects split by language – `{ html, ts, css, bash }` – never mixed strings.
`<sc-demo>` renders a tab per language next to "Preview" (highlighted with Shiki, loaded lazily); use
`codeOnly` for snippets without a live preview (configuration, install steps). Group them with
`satisfies Record<string, ScCode>`.

Showcase rules decided with the owner:

- No grouping or tagging of demos by difficulty (no basic / intermediate / advanced). The table of contents is a
  flat list in page order.
- Demos show either the live preview or the code (tabs), never both at once.
- Snippets should be complete and copyable where it matters, following angular.dev's style – e.g. the Signal Forms
  example shows imports, a data `interface`, the typed model `signal<SignupData>({ … })` (one property per line),
  the `form()` schema and the submit handler. Live example and snippet use the same names.
- Every form-related control is shown with all four integrations on the "Forms integration" page
  (signals, template-driven, reactive, Signal Forms).

The docs search index is generated from the `*.examples.ts` files and page templates by
`scripts/build-search-index.mjs`; give demos and `sc-api` blocks meaningful titles and member descriptions, they are
what users search for.

`ScPage` builds the "on this page" table of contents from all `<sc-demo>` and `<sc-api>` blocks automatically,
in page order. New section types extend `ScSection` and provide themselves under that token.

## Checklist: new component

1. Entry point folder in `projects/ui/<name>/` (see layout above) – no registration needed, ng-packagr finds it.
2. Implementation following the rules above, JSDoc with example + CSS variables.
3. Tests per `docs/TESTING.md` (only if there is logic).
4. Showcase page + entry in `navigation.ts` and `app.routes.ts`.
5. Row in `docs/MIGRATION.md`, tick it off in `docs/ROADMAP.md`.
6. `npm run lint && npm test && npm run build`.
