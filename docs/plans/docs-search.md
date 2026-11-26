# Docs search: plan

Status: decided A (gigamenu 0.8.0), generated git-ignored index, API members searchable. All steps done (2026-11-24); the browser check is left to `showcase-reviewer`.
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

|            | A: use gigamenu                                            | B: build our own (showcase only)                  |
| ---------- | ---------------------------------------------------------- | ------------------------------------------------- |
| Effort     | small: wiring + index                                      | medium: dialog + input + option list + ranking    |
| Dogfooding | the owner's own library, finds its gaps                    | uses `@flxg/ui` (FxDialog, fxInput, listbox)      |
| Fit        | frecency, shortcuts, breadcrumbs are overkill but harmless | exactly what the docs need, uses our theme tokens |
| Risk       | pre-1.0 API, own styling, extra devDependency              | more code to maintain                             |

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

- Resetting the query when the palette closes is being fixed in gigamenu itself.
- Row-level jump for API hits (currently they open the API section).
- Resolved: A (gigamenu); index built on every start/build; API members are searchable.

## Spike findings (Step 1, 2026-11-24)

Setup: `@flxgde/gigamenu@0.7.0` as devDependency; `<gm-gigamenu>` in `app.ts`, NAV registered via `registerPage`.

- **Import path:** `@flxgde/gigamenu` (README's `gigamenu` is wrong). Exports `GigamenuComponent`, `GigamenuService`; also `./styles.css`.
- **Router:** must call `gigamenu.setRouter(inject(Router))` (otherwise throws on navigation). Works.
- **Shortcuts:** `Ctrl+K` and `/` open it, typing filters, Enter navigates, Esc closes. Verified in Chrome.
- **Dark mode:** follows the `dark` class on `<html>` (our `.dark`); light and dark verified visually.
- **Tailwind:** NOT styled without `@source '../../../node_modules/@flxgde/gigamenu';` in showcase `styles.css` (panel rendered unstyled in the top-left). With it, OK (+8 kB CSS raw).
- **Styling vs our tokens:** hard-coded `neutral-*` / `blue-*` / `purple-*` classes, not `--fx-*` tokens; looks close in dark, neutral-grey instead of our theme in light; the primary color presets do not apply. Item/panel template overrides (`gmItem`, `gmPanel`) could fix it. Default items show a "P"/"C" badge and "page" tag, footer says "gigamenu" and "Tab params" (misleading for us; `gmFooter`/`gmItem` can replace).
- **Deep links:** `registerPage({ path: '/select#virtual-scroll' })` does NOT work: it calls `router.navigate([path])`, the `#` is not parsed as a fragment, the unknown URL redirected to `getting-started`. Workaround works: `registerItem({ category: 'page', action: () => router.navigateByUrl('/select#virtual-scroll') })` jumped and scrolled to the section.
- **Anchor scrolling:** already enabled (`withInMemoryScrolling({ anchorScrolling: 'enabled' })`); `ScDemo` sets `id = slugify(title)` with `scroll-mt-6`; `ScToc` already uses fragments. Nothing to add.
- **Frecency:** persisted in localStorage and re-ranks results (a previously chosen item jumped to the top for an empty query); harmless for docs, cannot be easily disabled (not checked).
- **Bundle (showcase build, initial):** main 8.5 -> 37.0 kB raw (2.6 -> 10.3 kB transfer); styles 49.3 -> 57.7 kB raw (8.1 -> 9.3 kB); initial total 386.5 -> 423.4 kB raw (98.6 -> 107.5 kB transfer). Library unaffected (`projects/ui` does not import it). Built with Angular 22.1.5 partial compilation, works on our Angular 21.
- **Not checked:** touch/mobile layout, frecency opt-out, screen reader behavior, keyboard focus trap.

Recommendation: A (use gigamenu). Everything needed works; deep links need the `registerItem` + `navigateByUrl` workaround (fine, we generate the index anyway), and a `gmItem`/`gmPanel` override is optional polish for theme tokens.

## Decisions and results (Steps 2 and 3, 2026-11-24)

- Owner: option A; index generated on every `npm start` / `npm run build` (git-ignored); API members are searchable.
- Gigamenu 0.8.0 handles fragments in `registerPage`, `setRouter` removed. `registerPage` with `/select#api` works.
- `scripts/build-search-index.mjs` (+ `scripts/search-index-parse.mjs`) writes `projects/showcase/public/search-index.json`
  (423 entries: 30 pages, 140 sections, 253 API members). Wired as `prestart` / `prebuild`; `npm test` does not need it.
  The app fetches it at startup (`search/search-registry.ts`); a missing index silently means no search entries.
- PrimeNG keywords come from the first `fx` token of each docs/MIGRATION.md row, matched to the page with the longest key
  (path or label word) that prefixes that token. Rows without a page (floatlabel, iconfield, ...) are not searchable.
- API members link to the section of their `sc-api` (fragment `api`, or the slug of its title); the label is `Page › name`.
- Verified in Chrome: Ctrl+K, "virtual", "p-table" (finds Table), "matchMode", Enter on an API entry navigates to `/select#api`.
- `ng serve` run directly (not via `npm start`) does not regenerate the index; use `npm run search-index`.
