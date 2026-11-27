# flxg-utils – @flxg/ui

Lightweight, signal-only Angular component library (Angular CDK + Tailwind CSS 4) replacing the now commercial
PrimeNG in the owner's apps (which use PrimeNG 21 on Angular 21). Only the components those apps need are built.
`projects/ui` is the library (`@flxg/ui`, one secondary entry point per component), `projects/showcase` is the
docs/test app. The toolchain is pinned to **Angular 21** on purpose (consumer apps are still on 21); peer deps
allow 21–22. Plan: migrate the apps from PrimeNG to @flxg/ui first, then upgrade everything to Angular 22.

## Commands

```bash
npm start          # showcase dev server (http://localhost:4200)
npm test           # Vitest: library (ng test ui) + showcase (ng test showcase)
npm run lint       # ESLint + prettier --check – must pass
npm run format     # prettier --write .
npm run build      # library (dist/ui) + showcase
```

## Rules – read before writing code

- **English only** in the repo – code, comments, docs and showcase texts (CONVENTIONS.md → Language).
  The owner chats in **German**; answer in German.
- `docs/CONVENTIONS.md` – files (one class per file, max 150 lines), signals-only, styling, showcase, new-component checklist
- `docs/TESTING.md` – few meaningful behavior tests, never CSS classes; how to verify without a browser
- `docs/ARCHITECTURE.md` – why things are the way they are; update when a decision changes
- `docs/ROADMAP.md` – status, **next steps**, open questions and TODOs; tick off / add items when finishing work
- `docs/MIGRATION.md` – PrimeNG → @flxg/ui mapping; add a row for every new component

## Workflow

- Plan bigger steps first (milestones in ROADMAP.md), then implement one milestone, then let the owner review.
- Milestone plans live in `docs/plans/<milestone>.md`, detailed enough for a cheaper model to implement them.
- Done means: `npm run lint`, `npm test` and `npm run build` pass, the showcase page exists, docs are updated.
- Per step: `milestone-implementer` → `milestone-reviewer` (code) + `showcase-reviewer` (browser) → fix commit for the
  findings. After any agent run or amend, re-run lint, test and build yourself before reporting.
- Ask the owner for decisions with the AskUserQuestion prompt (concrete options, recommended first), never as a
  text list. When the owner is away: take the simplest recommended option, implement it and record it in
  `docs/plans/owner-questions.md` for later review.
- When a task finishes (merged and verified, or blocked), ask the owner with AskUserQuestion what to start next:
  open ROADMAP items and follow-ups that fit the free implementer slot, recommended first. Steps that are part of
  an already approved plan (review → fix → merge, next step of the same plan) continue without asking.
- Infrastructure around the library (agent docs, MCP, package metadata) mirrors Angular's own structure and naming –
  check `node_modules/@angular/*` before inventing a format.
- If the owner's dev server on :4200 cannot be restarted (new `angular.json` assets), run a second one on another
  port (e.g. `npx ng serve showcase --port 4045`) for browser checks; never restart the owner's server. Known issue
  (2026-11-27): Chrome could not load a second server on :4045 – neither inside nor outside the Bash sandbox, neither
  on `::1` nor on `127.0.0.1` (`curl` got 200) – while the owner's `ng serve --host 0.0.0.0` on :4200 works. Until
  that is solved, ask the owner to restart :4200 instead.
- Parallel work (owner decision 2026-11-26): up to **2 implementers at a time**, each in its own git worktree and
  branch (Agent tool `isolation: "worktree"`), only for tasks with disjoint files (no shared infrastructure such as
  theme.css, `FxDropdown`, `sc-demo`). Each worktree gets its own dev server port. The main session reviews per
  branch, merges sequentially into `main` (resolving conflicts in angular.json / navigation / routes / MIGRATION) and
  re-runs lint, test and build on `main` after every merge. `docs/ROADMAP.md` and `docs/plans/owner-questions.md`
  are edited only by the main session on `main`; implementers put their open questions into their task's plan.
- Commit after each finished, verified step (conventional commit messages, `Co-Authored-By` trailer).
  Branch `main`, remote `origin` on GitHub; push only when the owner asks.
- Check claims about Angular APIs against the installed sources (`node_modules/@angular/*`) and angular.dev –
  angular.dev already documents v22, we build on v21 (see ARCHITECTURE.md → Signal Forms).
- Browser checks of the showcase work via the Chrome extension (`/chrome`, dev server on :4200) when it is
  connected; otherwise verify UI behavior with tests (see TESTING.md) and say what was not checked visually.
- npm 12 warns that install scripts (esbuild, lmdb, …) are blocked – builds and tests work anyway.
- The showcase uses Shiki only as a devDependency; the library itself must stay free of runtime dependencies
  besides Angular + `@angular/cdk`.
