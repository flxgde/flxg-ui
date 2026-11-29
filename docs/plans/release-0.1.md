# Release 0.1.0: implementation plan

Status: planned 2026-11-27, not started. Written for `milestone-implementer`, one step per run, steps in order. Read
`CLAUDE.md`, `docs/CONVENTIONS.md`, `docs/ARCHITECTURE.md` and the ROADMAP sections "Versioned docs" and "Open TODOs".

Goal: everything is ready so that the owner only has to do the account steps (trusted publisher, docs host) and push the tag `v0.1.0`. Nothing is published or pushed by the agents.

## Decisions (owner, 2026-11-27 – do not change without asking)

- **Package name `@flxgde/ui`** (owner, 2026-11-29): the owner's npm scope is `@flxgde` (it already hosts
  `@flxgde/gigamenu`, repo `github.com/flxgde/gigamenu`), so the package is renamed from `@flxg/ui` before the first
  publish. No scope registration needed.
- **Version 0.1.0** (no prerelease).
- **npm trusted publishing** (OIDC from the GitHub workflow, no `NPM_TOKEN` secret, provenance). The owner links the
  package / scope to the repo on npmjs.com.
- **Hand-written CHANGELOG** (`projects/ui/CHANGELOG.md`, Angular style: per version Features / Bug Fixes / Breaking
  Changes, short). 0.1.0 = an overview of what the package contains.
- **Versioned docs on the owner's own host:** CI builds one showcase per release tag under `/vX.Y/` (latest also at
  `/`) and uploads it as an artifact; the deploy step to the host is added later when the owner names target and
  access (a clearly marked placeholder, no invented secrets).

## Step 0 – Rename `@flxg/ui` → `@flxgde/ui`

- One mechanical commit: every `@flxg/ui` (977 occurrences in 453 files on 2026-11-29: library entry points and
  `ng-package.json` / `package.json` name, tsconfig `paths`, imports in library, showcase and examples, schematics
  (`collection.json` usage, `ng g @flxgde/ui:primeng-migration`, the import targets in the mapping tables and
  `fx-api.generated.ts`, golden files), agent docs and generated `llms` files, docs, `CLAUDE.md`, README). Check
  the generated FESM file names (`fesm2022/flxgde-ui-*.mjs`) and that nothing derives names from the old scope
  (scripts with hard-coded `flxg-ui`, `dist/ui` paths stay).
- Keep `flxg` where it is not the package name (`fx` prefix, `TODO(flxg-migration)`, `flxg` key in `package.json`
  for the agent docs – decide: rename the key to `flxgde`? Keep `flxg` unless the owner says otherwise, and list it
  under Open questions).
- Verify: `git grep '@flxg/'` returns nothing; lint, test, build; CLI run of the migration schematic in a scratch
  workspace with the packed tarball (`ng g @flxgde/ui:primeng-migration`).
- Plans under `docs/plans/` keep the old name in historical text (only the README / ARCHITECTURE / MIGRATION /
  CONVENTIONS / TESTING / ROADMAP docs are updated).

## Step 1 – Package metadata and contents

- `LICENSE` (MIT) at the repo root (none exists today although `package.json` says MIT) and copied into `dist/ui`
  (ng-package assets). Copyright holder: the repo's git user name (`flxgde`) – the owner can change it.
- `projects/ui/package.json`: version `0.1.0`, `repository` (`git+https://github.com/flxgde/flxg-utils.git`,
  `directory: projects/ui`), `homepage` (the GitHub repo URL until the docs host is known), `bugs`; check the
  `peerDependencies` ranges (21–22) and that `dependencies` only has `tslib`.
- `projects/ui/README.md` (the npm page): install, `provideFxUi()`, theme CSS / Tailwind setup (`@source`), one usage
  example, links to the docs and to the migration command (`ng g @flxg/ui:primeng-migration`), agent docs, Angular
  support (21–22), license. Short; verify every snippet against the code.
- `scripts/check-package.mjs` (run by `npm run build` after `build:ui`): `npm pack --dry-run --json` in `dist/ui`;
  fail on unexpected files (specs, schematic `testing/` fixtures, `tmp/`, `.tsbuildinfo`) and on missing required
  ones (`LICENSE`, `README.md`, `CHANGELOG.md` once step 2 exists, `package.json`, `schematics/collection.json`,
  `schematics/package.json`, `resources/`, `styles/`); print the tarball size.
- Tests: none – the script is the test (make it fail once on a planted file, then remove the file).

## Step 2 – CHANGELOG and release procedure

- `projects/ui/CHANGELOG.md` for 0.1.0: entry points grouped (form controls, selection, overlays, table, trees,
  navigation & layout, display), theming (tokens, presets Relief / Soft / Sharp, theme designer), agent docs, the
  PrimeNG migration schematic, supported Angular versions, known limitations (link the ROADMAP section). No
  commit-by-commit list. Shipped in `dist/ui` (assets).
- `docs/RELEASING.md`: the release procedure (bump the version in `projects/ui/package.json`, CHANGELOG entry,
  commit, tag `vX.Y.Z`, push the tag) and the one-time owner steps (configure the
  trusted publisher on npmjs.com for `flxgde/flxg-utils` and the workflow file name, set up the docs host).

## Step 3 – CI: trusted publishing and tag check

- `.github/workflows/ci.yml` publish job: trusted publishing per the current npm docs (docs.npmjs.com "Trusted
  publishers": required npm CLI version – Node 22's bundled npm may be too old, then update npm in the job or use a
  Node version that ships a new enough npm; `permissions: id-token: write`; no `NODE_AUTH_TOKEN`; provenance as the
  docs say). Publish with `--access public`.
- Guard step: the tag `vX.Y.Z` must equal the version in `projects/ui/package.json`, else fail before publishing.
- Prerelease versions (`0.2.0-next.1`) publish with `--tag next`.
- Keep the action versions pinned as today; no new third-party actions. The workflow can only really run on GitHub –
  check the YAML syntax locally with what is already installed and say what could not be verified.

## Step 4 – Versioned docs build

- Showcase build per version: `ng build showcase --base-href /vX.Y/`; check that assets, `llms.txt` links, the
  search index and the router work under a sub path (fix absolute paths). A `versions.json` (released versions +
  latest), generated in CI from the git tags; a small version picker in the showcase header reads it and fails soft
  when the file is missing (e.g. `npm start`). Latest is also built for `/`.
- CI job `docs` on tags: builds `/vX.Y/` and `/`, uploads the result as artifact `docs-vX.Y`; a disabled
  `deploy-docs` placeholder job with a TODO for the owner's host.
- Browser check: serve the built output under a sub path with a tiny node static server script in the scratchpad
  (no new dependencies), click through a few pages, search, llms links, and the version picker with a fake
  `versions.json`.

## Done means

Per step: lint, test, build pass; docs updated (ROADMAP is the main session's). Nothing pushed, nothing published.

## Open questions

- (fill in while implementing)
