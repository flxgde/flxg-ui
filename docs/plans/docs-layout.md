# Showcase docs layout: implementation plan

Status: done (2026-11-26). Written for an implementing agent (`milestone-implementer`, one step per
run). Read `CLAUDE.md`, `docs/CONVENTIONS.md`, `docs/TESTING.md` and "How to work" in `docs/plans/M3.md` (applies
unchanged). Showcase only – no library change unless a component turns out to be broken on small screens (then stop
and report).

## Goal (owner request 2026-11-26)

The docs are tuned for laptop widths: on a big desktop most of the screen is empty (content capped at `max-w-6xl`,
TOC only from `xl`), on a phone the fixed sidebar takes the screen. Make every page work on **phone, laptop and wide
desktop**, put the **theme designer preview next to the token list** on wide screens, and give component pages an
**API tab** with nicer API formatting.

Current structure: `app.ts` = flex row of `<sc-sidebar>` (always visible) + `<main class="px-10 py-8">` with
`mx-auto max-w-6xl`; `shared/page.html` = content column + sticky TOC aside (`w-52`, `xl:block`); `sc-demo` = header
with tabs, preview (`flex flex-wrap gap-3 p-5`), code block; `sc-api` = one table per API section.

## Decisions (owner-reviewed 2026-11-26)

- **Breakpoints (Tailwind defaults):** phone `< md` (768), laptop `md`–`2xl`, wide `≥ 2xl` (1536). No custom
  breakpoints.
- **Phone (`< md`):** the sidebar becomes an off-canvas drawer opened by a menu button in a small sticky top bar
  (logo, menu button, search button) – built with our own `fx-drawer` (`position="left"`), closes on navigation. Main
  padding `px-4 py-6`. TOC hidden. Demo header wraps (title above the tabs), preview `p-4`, code blocks scroll
  horizontally, API tables become stacked cards (name + type on top, default + description below) instead of a
  4-column table.
- **Laptop (`md`–`2xl`):** like today; TOC from `xl`.
- **Wide (`≥ 2xl`):** content max width grows (`2xl:max-w-[96rem]`), TOC stays on the right. **Demos with a code tab
  get a split view option:** on `2xl` the demo shows preview and code side by side (two columns) instead of tabs –
  the tabs stay for smaller screens. Opt-out per demo (`[split]="false"`) for wide previews such as tables, which
  keep the tab layout and use the full width.
- **Theme designer:** on `xl` and up a two-column grid: token editor left, **preview right in a sticky column**
  (`sticky top-8`, own scroll if taller than the viewport); light/dark previews stacked vertically in that column.
  Below `xl` the current stacked order (preview, tokens, export).
- **API tab:** component pages get page-level tabs **"Examples | API"** (like PrimeNG's "Features | API") rendered by
  `sc-page` when the page has `sc-api` sections: the API sections move into the second tab, the TOC shows the
  sections of the active tab. Tab state in the URL fragment-free query param `?tab=api` so links and the search can
  target it (search hits of kind `api` open the API tab). Pages without API (getting started, theming, theme designer)
  have no tabs.
- **Nicer API formatting:** per API section a card with a heading and an optional one-line intro; rows as a
  definition list on phone, a table on larger screens; name in mono with the binding shape (`[(value)]`, `(closed)`),
  type as a mono "pill", default dimmed, description as normal text with inline `code` rendering for backticks
  (`ApiRow.description` already uses backticks – render them as `<code>`); inputs / outputs / models / methods
  visually grouped by a small badge derived from the name shape (`[x]` input, `(x)` output, `[(x)]` model, `x()`
  method, plain = type/other).
- **Search:** API hits link to `?tab=api#<section>`; the existing row-level jump TODO stays.
- **Agent docs generator:** unaffected (it reads page html / api files, not the layout) – verify it still runs.

## Steps (one commit each; lint, test, build green; browser check at 390 px, 1280 px and 1920 px)

1. [x] **App shell responsive:** top bar + drawer sidebar on phone, padding, wide max width. Browser check: navigation on
       a phone width (drawer opens/closes, closes on navigation, focus returns), no horizontal page scroll anywhere.
       Window resizing may not work in the Chrome tools – then check with a temporary `max-width` wrapper or the device
       toolbar and say so.
2. [x] **Demos and API on small screens:** demo header wrap, preview padding, code scroll; API cards on phone.
3. [x] **Split view on wide screens** for demos with code (opt-out for wide previews: all table demos, the theme
       designer preview if it is a demo, forms integration if it does not fit) – decide per page and list the opt-outs.
4. [x] **Page tabs "Examples | API"** in `sc-page`, query param, TOC per tab, search links to the API tab. Test (one):
       switching to the API tab shows the API sections and hides the demos, `?tab=api` opens it directly.
5. [x] **Nicer API formatting** (card per section, binding badges, inline code in descriptions).
       Since step 2 the API markup exists twice in `api-table.html` (phone `<dl>` + `md` table): merge it into **one**
       structure first (e.g. one row element that is a stacked card on phone and a grid row from `md`, or an
       `sc-api-row` sub-component), with the section heading inside the card. Keep name and type distinguishable for
       screen readers (type not inside the `dt`).
6. [x] **Theme designer two-column layout** with the sticky preview.
7. [x] **Wrap-up:** ROADMAP ticks, CONVENTIONS → Showcase (split opt-out, API tab), browser check of all pages at the three
       widths with `showcase-reviewer`.

## Tests

Only the page-tab test in step 4 (behaviour). Layout is checked in the browser, not in unit tests.

## Owner decisions (2026-11-26)

- Split view on `2xl` as planned (tabs below `2xl`, opt-out `[split]="false"` for wide previews).
- API tab state as query param `?tab=api` (no route segment).

## Parallel run

Runs in parallel with `docs/plans/motion.md` in its own worktree/branch. Do not touch `theme.css`, library code or
`docs/ROADMAP.md` / `docs/plans/owner-questions.md`; put new open questions below.

## Open questions (fill in while implementing)

- Step 3: `[split]="false"` opt-outs: all demos on the Table page (wide previews). Every other demo with code splits on `2xl`; no page was visibly too narrow at 1920 px (preview column about 640 px). Split is decided with `matchMedia` (min-width 96rem), so the tab buttons disappear in split mode and only the code-language tabs remain.
- Step 4: tabs are plain links (`?tab=api`, query param kept); sections hide themselves via `ScPageTab` (display none), so demo state survives tab switches. `ScApi` registers with the page, tabs only appear when the page has an API. The search index API hits now navigate to `?tab=api#<section>` (only verified in code, not via the palette).
- Step 6: the theme designer drops the page TOC (`[toc]="false"`, new `sc-page` input) and uses a `22rem` preview column (`18rem` clipped the samples). The sticky wrapper sits outside `sc-demo` (its `overflow-hidden` would break sticky). Resolved.
- Step 7: all routes swept at 390 / 1280 / 1920 px (see the commit message of the wrap-up); the search palette link to `?tab=api` is still only verified in code. Still open: row-level jump from API search hits.
