# Markdown per docs page (llms): implementation plan

Status: planned (2026-11-27, owner request). Written for `milestone-implementer`; "How to work" of
`docs/plans/M3.md` applies (one commit per step, lint + test + build green, stop and report instead of guessing).
Runs in parallel with `docs/plans/m8-followups.md` – touch only the files listed here.

## Goal

Like primeng.dev (`/llms.txt`, `/llms/components/<name>.md`): every showcase page is also served as markdown, and
the page header offers "Copy as Markdown" and "View as Markdown". The content is exactly what the npm package ships
(`scripts/build-agent-docs.mjs`, see `docs/plans/agent-docs.md`) – one generator, two outputs.

## Decisions (defaults, owner may veto)

- **URLs:** `/llms.txt` (index in llmstxt.org format: `# @flxg/ui`, one-line summary, `## Components` / `## Guides`
  lists of `- [Title](llms/components/<page>.md): <summary>`), `/llms/best-practices.md`,
  `/llms/components/<page>.md`, `/llms/guides/<page>.md`. Same file names as `dist/ui/resources/`.
- **Generated, not committed:** the generator gets a second output folder `projects/showcase/public/llms/` plus
  `projects/showcase/public/llms.txt` (both added to `.gitignore`). It runs in `prestart` and `prebuild` next to the
  search index (`npm run agent-docs`), so `npm start` serves them without a library build. The generator must not
  depend on `dist/` (check; copy `projects/ui/resources/best-practices.md` itself).
- **One render, two targets:** keep rendering in memory once, then write the same map to `dist/ui/resources` (only
  when `dist/ui` exists, i.e. after `ng build ui`) and to the showcase folder. `build:ui` keeps calling it.
- **Links inside the markdown** stay relative (`../guides/…`), they work in both places.
- **No `llms-full.txt`** for now (all pages in one file) – later if agents ask for it.
- **Header actions** in `ScPage` (`projects/showcase/src/app/shared/page.html`), only for pages that have a markdown
  file (every nav page except `theme-designer`): a small button "Copy as Markdown" (fetch the file, write it via
  `navigator.clipboard`, show "Copied" for 2 s, polite live announcement via `LiveAnnouncer`) and a link
  "View as Markdown" (`href="llms/<folder>/<page>.md"`, `target="_blank"`). The folder/page comes from a new optional
  `ScPage` input or from the route path + a component/guide flag – pick the variant that needs no change of every page
  file if possible (e.g. derive from `navigation.ts`), report it. Respect the 150-line limit (extract a small
  `ScPageMarkdown` component if needed).
- **Discoverability:** `<link rel="alternate" type="text/markdown" href="llms.txt">` is not needed; add one line to the
  getting-started page intro or footer: "Docs for AI agents: /llms.txt".

## Steps

1. Generator: second output folder, `llms.txt`, `best-practices.md` copy, no `dist` dependency, `.gitignore`,
   `prestart` / `prebuild` hooks. Verify `npm start` (own port, e.g. 4043) serves `/llms.txt` and
   `/llms/components/button.md` with the right content (curl). ARCHITECTURE → "Agent docs": one paragraph.
2. Showcase header actions (`ScPage` or `ScPageMarkdown`), getting-started hint. Test: one showcase test that the
   copy button fetches `llms/components/<page>.md` and writes it to the clipboard (mock `fetch` / clipboard), and that
   `theme-designer` has no actions. Browser check when Chrome is connected (copy, link, dark mode, phone width).

## Open questions

- Step 1: `llms.txt` has no `llms-full.txt` and no per-group headings; summaries are the first intro sentence of each page.
- Step 2: the markdown URL is derived in `ScPage` from the route path (`llms/components|guides/<path>.md`, folder by `importPath`), so no page file changed. Not checked in a browser (copy, dark mode, phone width).
