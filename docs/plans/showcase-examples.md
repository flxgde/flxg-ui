# Showcase examples as full files: implementation plan

Status: done (2026-11-26), all steps reviewed and browser-checked. Written for an implementing agent
(`milestone-implementer`, one step per run). Read `CLAUDE.md`, `docs/CONVENTIONS.md`, `docs/TESTING.md` and the
"How to work" section of `docs/plans/M3.md` first – it applies unchanged (steps in order, one commit per step, only the
listed tests, browser check when Chrome is connected, stop and report instead of guessing).

## Goal

Today every demo is maintained twice: the live markup in `<page>-page.html` (+ fields in `<page>-page.ts`) and a
hand-written excerpt in `<page>-page.examples.ts` (`ScCode` strings). The excerpts drift and are incomplete. New: every
live demo is **one self-contained example component file**, the page renders that component, and the demo's code tab
shows **exactly that file** – what you see is what runs (like PrimeNG's docs).

## Decisions (owner, 2026-11-26 – do not change without asking)

- **Source via asset, loaded on demand.** `angular.json` has **one asset entry per page** that copies
  `pages/<page>/examples/*.example.ts` to `examples/<page>/` (served as `examples/<page>/<name>.example.ts`; owner
  decision 2026-11-26, a single `**` glob would keep the `examples/` folder in the path and a copy script into
  `public/` would go stale in the dev server); the demo fetches the file when its code tab is opened. No generation script, cannot drift.
- **The code tab shows only the full file** (one tab, label `TS`); no extracted template tab.
- **Examples are self-contained:** own data (city lists etc.) inside the file, only `@angular/*` and `@flxg/ui/*`
  imports – never showcase-internal imports (`../../shared`, page files). Copy, paste, runs. Duplicated data is fine.
- **After M7.** The M7 pages (dialog inline demo, drawer, tabs, stepper, progressbar, breadcrumb) are converted with
  the rest.

## Decisions (made while planning)

- **Layout:** `pages/<page>/examples/<name>.example.ts`, one component per file, class `<Page><Name>Example`
  (e.g. `TabsBasicExample`), selector `sc-<page>-<name>-example`. `<name>` is kebab-case and short (`basic`,
  `disabled`, `lazy`, `float-label`). Standalone, `ChangeDetectionStrategy.OnPush`, **inline `template`** (no
  `templateUrl` – the file must be complete), signals for state, `styles` only if really needed.
- **Usage on the page:** `<sc-demo title="Basic" example="tabs/basic"><sc-tabs-basic-example /></sc-demo>`. The
  `example` path is relative to `pages/` without `.example.ts`. The page component only imports the example classes;
  the page's own fields for demos disappear.
- **`ScDemo`:** new input `example?: string`. Tabs: `Preview` + `TS` when `example` is set. On first activation of
  the `TS` tab it loads `examples/<example>.example.ts` (`<example>` = `page/name`) through a small `ScExampleSource` service (`fetch`, cached per
  path in a `Map<string, Promise<string>>`, error → the code block shows "Source could not be loaded."). Copy button
  copies the loaded source. The existing `code` input (`ScCode`) stays for `codeOnly` demos (getting started,
  theming tokens, shell / CSS snippets) and for demos without a live preview – nothing else uses it afterwards.
- **Consistency check at build time:** extend `scripts/build-search-index.mjs` (runs in `prestart` / `prebuild`)
  with a check that fails with a clear message when (a) an `example="…"` in a page html has no file, or (b) an
  `*.example.ts` file is not referenced by any page. Keep it in a separate small module
  (`scripts/check-examples.mjs`) that the index script imports, so the index script stays readable.
- **API rows stay** but the file is renamed `<page>-page.examples.ts` → `<page>-page.api.ts` once its `*_CODE`
  constant is gone (the search index reads all `.ts` files of the page folder, so the rename does not break it –
  verify). Update the ROADMAP TODO "Agent docs" that mentions `*.examples.ts`.
- **One class per file**, except a dialog example's content component (see step 4).
- **Line limit:** examples follow the 150-line rule like all code. If a table example with inline data exceeds it,
  shrink the data (5–8 rows are enough) or generate rows in a loop (`Array.from`) – no lint exception.
- **Lint applies to examples** (they are part of the showcase project) – good, examples must be exemplary.
- **Search index:** sections are still parsed from `<sc-demo title>`; nothing to change except the check above.

## Steps (one at a time; each ends with `npm run lint && npm test && npm run build` green and one commit)

### Step 1 – Infrastructure + reference page

- `angular.json` (showcase build options → `assets`): add per converted page
  `{ "glob": "*.example.ts", "input": "projects/showcase/src/app/pages/<page>/examples", "output": "examples/<page>" }`
  (**every new page folder with examples needs its entry and a dev server restart**; `scripts/check-examples.mjs`
  fails the build with the exact line to add when it is missing). Verify with
  `npm start` that `http://localhost:4200/examples/button/sizes.example.ts` is served, and with `npm run build` that
  `dist/showcase/browser/examples/…` exists.
- `ScExampleSource` (`shared/example-source.ts`) and the `example` input of `ScDemo` as described above (keep
  `demo.ts` under 150 lines; the loading logic belongs in the service).
- `scripts/check-examples.mjs` + call from the search index script.
- Convert **one page completely** as the reference: `button` (small, many demos). Delete its `BUTTON_CODE`, rename
  the file to `button-page.api.ts`.
- Docs: CONVENTIONS → Showcase (how a demo is written: example file rules above, the `example` attribute, no
  hand-written code excerpts any more), ARCHITECTURE (short "Showcase examples" note: why assets + fetch).
- Test (update `shared/demo.spec.ts`, it is the only one): with `example="x/y"` and a stubbed `fetch`
  (`vi.stubGlobal`) the `TS` tab shows the fetched source; the request goes to `examples/x/y.example.ts`. Drop the
  parts of the old test that only covered multi-language tabs if they become redundant – keep one assertion that the
  preview is hidden while the code tab is open.
- Browser: button page – preview works, `TS` tab shows the full file highlighted, copy works, light + dark.

### Step 2 – Form pages

input, field, checkbox, radio, select, multiselect, select-button, listbox, toggle, datepicker, forms (Forms
integration). Same procedure per page as `button`. The forms page shows four integrations – one example file per
integration.

### Step 3 – Display and layout pages

tag, badge, spinner, avatar, chip, meter-group, message, skeleton, divider, card, panel, tabs, stepper, progressbar,
breadcrumb, block-ui (and any other page of these navigation groups).

### Step 4 – Overlay pages

toast, confirm, dialog (incl. inline dialog), drawer, tooltip, popover, menu. Overlay examples that need a service
(`FxToast`, `FxDialog`) inject it inside the example. A dialog example needs a content component: it goes into the
**same** example file (one file per example stays the rule). This is the only allowed exception to "one class per
file" – add it to CONVENTIONS → Showcase in step 1 already, scoped to `*.example.ts`.

### Step 5 – Table

The table page has the most demos (sorting, multi sort, paginator, filters, selection, row expansion, template mode,
filter panel, lazy loading, state storage, scrolling, virtual scroll, custom cells, loading, empty state). Shared
mock data becomes per-example data (small, generated with `Array.from`). The lazy demo keeps its fake backend inside
the example (a `setTimeout`-based loader). Add live demos for `stateStorage` and a custom `fxFilter` template (ROADMAP
TODO "Showcase: live demos for table stateStorage and a custom fxFilter template") – they are cheap now.

### Step 6 – Wrap-up

- No `*_CODE` constants left except `codeOnly` snippets; no `*-page.examples.ts` file left (`git ls-files` check).
- Pages without live demos (getting started, theming) keep `codeOnly` + `code`.
- ROADMAP: tick this plan, update the agent-docs TODO (examples now live in `pages/*/examples/*.example.ts` – they are
  the source for `find_examples` later).
- Browser check of all pages with `showcase-reviewer`: every demo's `TS` tab loads, the shown file matches the preview
  (spot checks), no console errors (404 on an example would show up there).

## Tests

Only the updated `shared/demo.spec.ts` (step 1). The build-time check replaces tests for "every example exists".
No tests for example components themselves (they are demos, covered by the library tests and the browser check).

## Open questions (fill in while implementing)

Decided (owner, 2026-11-26):

- Served path is flat, `examples/<page>/<name>.example.ts`, via one asset entry per page (see decisions).
- The copy button is only shown when the real source is loaded; loading and error texts are never copied.
- A response with `content-type: text/html` (SPA fallback) counts as an error.
- Examples must not rely on their own host layout: the preview wrapper applies `display: contents` to the example host.

## Wrap-up (2026-11-26)

All live demos are example files (141). Pages without live components keep hand-written snippets: getting started
and theming (`*-page.snippets.ts`, install / CSS / config snippets) and the toast "Position & default life" config
snippet (`TOAST_CODE` in `toast-page.api.ts`). The theming demos "Dark mode" and "Scoped" show a live preview with a
CSS snippet – CSS is not an example component, so they keep `code`. Every step was reviewed and browser-checked on a
second dev server; review fixes are in separate commits.
