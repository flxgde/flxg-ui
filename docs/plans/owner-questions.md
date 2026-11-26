# Questions for the owner (collected while working autonomously)

Started 2026-11-26. The owner gave a free hand: for every decision the simplest recommended option was taken and
implemented; this file lists them so the owner can review and decide whether something has to be rebuilt.
Format per entry: **context** – decision taken (default) – alternative(s) – where.

## Showcase examples (docs/plans/showcase-examples.md)

- **Root import in examples** – the datepicker examples use `injectFxConfig` from `@flxg/ui` (root entry, no
  secondary entry exports it). Taken: CONVENTIONS allows `@flxg/ui` (root) besides `@flxg/ui/*`. Alternative: write
  those examples without `injectFxConfig`. Where: CONVENTIONS → Showcase.
- **Duplicated helper logic** – 11 datepicker examples each contain the same `show()` formatter (~15 lines), because
  examples are self-contained. Taken: keep (consistent with "self-contained"). Alternative: a simpler inline display
  (e.g. `value()?.toLocaleDateString()`), less code per file but different output than before.
- **Table step 5** – the old code-only "State storage" snippet and the new live demo were merged into one live
  "State storage" demo (description combined). The custom filter demo uses `fx-select` with match mode `equals`
  (simplest); a multiselect with `in` would show multi-value filtering. Example data is per example and small
  (6 members / 3 users / generated rows); the virtual scroll example got team/country columns.
- **Dialog demos no longer share state** (step 4) – before, several dialog demos on the page shared one `user`
  and one "Answer:" output. Taken: every example keeps its own state (self-contained), so the confirm and the
  destructive confirm demo each show their own answer and the inline dialog shows a fixed name. Alternative: one
  combined example for the related dialog demos (shared state, but one larger file).

## Agent docs (markdown files)

Plan `docs/plans/agent-docs.md` – the defaults are listed there under "Decisions (taken as defaults)": package
layout like Angular's `bestPractices` key plus a `flxg.docs` folder, hand-written best-practices.md, component docs
**generated at build time into dist only** (not committed), guides for getting-started/theming/forms, MCP server
stays a TODO. Alternative worth deciding: commit the generated docs to the repo (reviewable in PRs, but can drift).

Decisions taken while implementing (steps 1 and 2): the generated guides live in `resources/guides/` (sibling of
`resources/components/`, so `flxg.docs.path` points to the components only); best-practices.md refers to both folders.
best-practices.md leaves out the plan's "a11y: do not add roles" as an absolute rule and states only what the code and
MIGRATION.md show (components set their own roles; where `aria-label` is needed).

Step 2 decisions: examples first, then all API tables (page order inside each group); live-only demos without source
(the theming color swatches) are skipped and replaced by a generated "Token reference" (the light and dark blocks of
`theme.css`, only in the theming guide); the showcase search hint in the getting-started intro is cut; `<code>`
becomes backticks. Code constants of snippet files are evaluated with the `typescript` devDependency
(`transpileModule` + `import()`), not parsed by regex. `search-index-parse.mjs` now also returns `type` / `default`
of API rows and holds the migration parsing; `scripts/showcase-sources.mjs` is the shared loader of both scripts.
Known gap (shared with the search index): migration rows are matched to a page by the first `fx-` token, so the
`fx-calendar` row (no page of its own) and the field wrappers (`fx-icon-field`, `fx-input-group`, `fx-float-label`) do
not show up in "Migrating from PrimeNG" of the datepicker / field page. Alternative: an explicit mapping table.

## Theme designer

Plan `docs/plans/theme-designer.md` – defaults: showcase page (no library code), token list checked against
theme.css at build time, defaults read live via getComputedStyle, raw CSS text + native color picker per token,
overrides applied app-wide via one `<style>` element and kept in localStorage, export of changed tokens only, WCAG
contrast hint per `*-contrast` pair. Not built: importing a pasted CSS block, a "custom theme active" banner on other
pages.

## Other
