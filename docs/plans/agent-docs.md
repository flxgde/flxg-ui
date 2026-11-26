# Agent docs (markdown files): implementation plan

Status: planned (2026-11-26), owner gave a free hand ("simplest recommended way, collect questions" –
`docs/plans/owner-questions.md`). Implement **after** `docs/plans/showcase-examples.md` is finished (the component
docs are generated from the example files). Written for an implementing agent; "How to work" of `docs/plans/M3.md`
applies. Scope: the markdown files only – the MCP server (`@flxg/ui-mcp`) stays a ROADMAP TODO.

## Goal

AI coding agents in the consumer apps should know how to use @flxg/ui without reading our source: a hand-written
`best-practices.md` and one generated markdown file per component, shipped inside the npm package and announced in
its `package.json` – the same shape Angular uses (`@angular/core/package.json` → `"angular": { "bestPractices":
{ "format": "markdown", "path": "./resources/best-practices.md" } }`).

## Decisions (taken as defaults – listed in owner-questions.md)

- **Package layout:** `dist/ui/resources/best-practices.md`, `dist/ui/resources/components/index.md` (list of all
  components with one line each and the import path) and `dist/ui/resources/components/<page>.md`.
  `projects/ui/package.json` gets
  `"flxg": { "bestPractices": { "format": "markdown", "path": "./resources/best-practices.md" }, "docs": { "format":
"markdown", "path": "./resources/components" } }`. Verify that ng-packagr keeps the custom key in
  `dist/ui/package.json`.
- **best-practices.md is hand-written** in `projects/ui/resources/best-practices.md` and copied by ng-packagr
  (`assets` in `projects/ui/ng-package.json`). Content (short, imperative, like Angular's file, ~80–120 lines): one
  import per secondary entry point (`@flxg/ui/<name>`), `provideFxUi()` and `FxConfig` (labels, size, first day of
  week), theme setup (`@import '@flxg/ui/theme.css'`, `@source`), signals-only API (`[(value)]`, `input()`), the four
  forms integrations, overlays are services (`FxToast`, `FxConfirm`, `FxDialog`; inline dialog discouraged),
  styling via `--fx-*` tokens instead of class overrides, a11y rules the components already implement (do not add
  roles), PrimeNG → @flxg/ui hints (pointer to the generated docs' "Migrating from PrimeNG" sections, the biggest
  differences: range value object, value-based tabs/stepper, no `appendTo`, breadcrumb needs the router). Facts
  must be checked against the code / docs, nothing invented.
- **Component docs are generated, not committed:** `scripts/build-agent-docs.mjs` runs after the library build
  (`build:ui` → `ng build ui && node scripts/build-agent-docs.mjs`) and writes into `dist/ui/resources/components/`.
  No drift, no review burden; `npm run agent-docs` alone regenerates them for a look (needs a previous `build:ui`).
- **Sources per page** (the showcase is the single source of truth, `navigation.ts` defines the pages):
  - title = nav label, group, import path and symbols from `<sc-page importPath symbols>`;
  - purpose = the `<span intro>` text of `<page>-page.html`;
  - API = the rows of `<page>-page.api.ts` as a markdown table (reuse `scripts/search-index-parse.mjs`, which already
    resolves `ApiRow` constants incl. spreads);
  - examples = every `<sc-demo title description example>` in page order: `### <title>`, description, then the full
    `*.example.ts` in a ```ts block; `codeOnly` demos with `code` are included with their snippets;
  - migration = the `docs/MIGRATION.md` rows that belong to the page (reuse the `primeKeywords` matching of the
    search index script – move it to `search-index-parse.mjs` if needed) as "Migrating from PrimeNG".
  - Pages without a component (getting-started, theming, forms) become `guides/<page>.md` instead of components
    (same generator, different folder) – theming and forms are exactly what agents need.
- **Text cleanup:** strip HTML tags and Angular interpolations from intro / descriptions; collapse whitespace;
  backticks stay.
- **Fail loudly:** the script throws when a page has no intro, no API rows (component pages) or an unknown example.
- **README:** one paragraph in `projects/ui/README.md` ("For AI agents: …") pointing to the files.

## Steps (one commit each; lint, test, build green)

1. `best-practices.md` + ng-package assets + `package.json` `flxg` key; verify `dist/ui` contains the file and the
   key. ARCHITECTURE short note ("Agent docs").
2. `scripts/build-agent-docs.mjs` + `build:ui` hook + `npm run agent-docs`; generate all pages; read 3 generated files
   (button, table, datepicker) and fix what reads badly. ROADMAP: tick the markdown part of the "Agent docs" TODO,
   keep the MCP server as its own TODO.

## Tests

None for the markdown content. The generator fails the build on missing sources. Optional: one vitest-free smoke
check in the script (asserts that `components/index.md` lists every nav page).

## Open questions (fill in while implementing)

See `docs/plans/owner-questions.md` → "Agent docs".
