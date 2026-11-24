# Docs search: plan

Status: planned (2026-11-24), waiting for owner decision (use `@flxgde/gigamenu` or build our own).
Written for an implementing agent. Read `CLAUDE.md`, `docs/CONVENTIONS.md`, `docs/TESTING.md` first.

Goal: a global search in the showcase (`Ctrl/Cmd+K`, `/`, and a button in the sidebar) that finds components,
page sections (demo titles) and API members (inputs, outputs, CSS variables) and jumps there.
The search lives **only in the showcase**; the library `@flxg/ui` gets no new component and no new dependency
(the apps do not need a command palette, see ROADMAP scope rule).

## What `@flxgde/gigamenu` is (checked on the npm registry, README of 0.7.0)

Keyboard-driven command palette for Angular, MIT, by the owner. Peer deps `@angular/{common,core,router}`
`^19 || ^20 || ^21 || ^22`, only `tslib` as dependency (no CDK). Provides `<gm-gigamenu>` + `GigamenuService`
(`open/close/toggle`, `registerPage`, `registerCommand`, `registerItem`, `discoverRoutes`), `Ctrl/Cmd+K` and `/`,
multi-word fuzzy filter with `keywords`, frecency ranking (localStorage), dark mode via class (default `dark`,
which is what the showcase uses), Tailwind default styling, template overrides (`gmItem`, `gmEmpty`, `gmHeader`,
`gmFooter`, `gmPanel`). Version 0.7.0 (pre-1.0, last publish 2026-09-03), ~267 kB unpacked.

Not verified (the npm web page returned 403, only registry metadata and README were read):
the README says `npm install gigamenu` while the package is `@flxgde/gigamenu` → check the real import path,
whether `registerPage` accepts a URL fragment (`/select#virtual-scroll`), and what Tailwind setup it needs
(`@source` for its classes?).

## Comparison

| | A: use gigamenu | B: build our own (showcase only) |
|---|---|---|
| Effort | small: wiring + index | medium: dialog + input + option list + ranking |
| Dogfooding | the owner's own library, finds its gaps | uses `@flxg/ui` (FxDialog, fxInput, listbox) |
| Fit | frecency, shortcuts, breadcrumbs are overkill but harmless | exactly what the docs need, uses our theme tokens |
| Risk | pre-1.0 API, own styling, extra devDependency | more code to maintain |

**Recommendation: A, time-boxed.** Step 1 is a spike with a decision gate; fall back to B only if gigamenu cannot
deep-link to sections or cannot be styled to match the theme (use `gmItem` / `gmPanel` first).

## Decisions

- Showcase only; gigamenu is a **devDependency** of the workspace, never imported from `projects/ui`.
- The search index is **generated at build time** (`scripts/build-search-index.mjs`, wired as `prestart` / `prebuild`),
  not collected at runtime, because pages are lazy routes and cannot be queried without loading them.
  Entries: page (from `NAV`), section (demo/api titles from the page templates), API member (`name` + `description`
  from the `*_API` rows in `*.examples.ts`). Each entry has `label`, `description`, `path`, `fragment`, `keywords`
  (component name, group, PrimeNG name from the MIGRATION table – so "p-table" finds Table).
- Deep links need router `anchorScrolling` and ids on sections; check what `section.ts` / `toc.ts` already provide
  before adding anything.
- English only, one class per file, max 150 lines (CONVENTIONS.md).

## Steps (commit after each when lint, test and build pass)

1. **Spike + decision gate:** install gigamenu as devDependency, mount `<gm-gigamenu>` in the app shell, register the
   `NAV` entries, check `Ctrl+K`, `/`, dark mode, Tailwind `@source`, fragment navigation. Report findings to the
   owner and **stop for the decision A or B**.
2. **Index generator:** script + generated `search-index.json` (git-ignored or committed, decide in the spike),
   one unit test for the parser (sections and API rows found, keywords built).
3. **Register the index** at startup (`registerPage` per entry, or a custom item for API members), deep links work.
4. **Search button** in the sidebar (`Search… Ctrl K`) calling `open()`; accessible name, visible in light and dark.
5. **Wrap-up:** showcase "Getting started" mentions the shortcut, ARCHITECTURE.md records the decision, ROADMAP tick,
   browser check with `showcase-reviewer` (open via shortcut and button, search "virtual", "p-table", "clear",
   jump to a section, Escape, dark and light).

## Open questions

- A or B after the spike?
- Is the generated index committed or built every time?
- Should API members be searchable on their own (many entries) or only page and section titles?
