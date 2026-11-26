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

## Agent docs (markdown files)

Plan `docs/plans/agent-docs.md` – the defaults are listed there under "Decisions (taken as defaults)": package
layout like Angular's `bestPractices` key plus a `flxg.docs` folder, hand-written best-practices.md, component docs
**generated at build time into dist only** (not committed), guides for getting-started/theming/forms, MCP server
stays a TODO. Alternative worth deciding: commit the generated docs to the repo (reviewable in PRs, but can drift).

## Theme designer

Plan `docs/plans/theme-designer.md` – defaults: showcase page (no library code), token list checked against
theme.css at build time, defaults read live via getComputedStyle, raw CSS text + native color picker per token,
overrides applied app-wide via one `<style>` element and kept in localStorage, export of changed tokens only, WCAG
contrast hint per `*-contrast` pair. Not built: importing a pasted CSS block, a "custom theme active" banner on other
pages.

## Other
