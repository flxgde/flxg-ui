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
npm run lint       # ESLint – must pass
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
- Commit after each finished, verified step (conventional commit messages, `Co-Authored-By` trailer).
  Branch `main`, remote `origin` on GitHub; push only when the owner asks.
- Check claims about Angular APIs against the installed sources (`node_modules/@angular/*`) and angular.dev –
  angular.dev already documents v22, we build on v21 (see ARCHITECTURE.md → Signal Forms).
- Browser checks of the showcase work via the Chrome extension (`/chrome`, dev server on :4200) when it is
  connected; otherwise verify UI behavior with tests (see TESTING.md) and say what was not checked visually.
- npm 12 warns that install scripts (esbuild, lmdb, …) are blocked – builds and tests work anyway.
- The showcase uses Shiki only as a devDependency; the library itself must stay free of runtime dependencies
  besides Angular + `@angular/cdk`.
