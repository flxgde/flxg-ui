# Releasing @flxgde/ui

Nothing here is automated beyond CI: the agents never publish, tag or push. CI (`.github/workflows/ci.yml`) builds,
tests and publishes on a pushed tag `vX.Y.Z` via npm trusted publishing (OIDC, no token).

## One-time owner steps (outside the repo)

Do them in this order, because npm binds a trusted publisher to the repository name.

1. **Rename the GitHub repository** `flxgde/flxg-utils` to `flxgde/flxg-ui` (Settings, General). GitHub redirects the
   old URL. Then update the local remote:
   `git remote set-url origin git@github.com:flxgde/flxg-ui.git`
2. **Publish 0.1.0 manually once, then configure the trusted publisher.** npm has no "pending" trusted publisher: the
   package must already exist on the registry before a trusted publisher can be added (npm docs, `npm trust`: "The
   package you're configuring must already exist on the npm registry"). So the first release is a manual one:
   `npm run build:ui && cd dist/ui && npm login && npm publish --access public` (scoped packages need
   `--access public`; use a 2FA-protected account, no token has to be stored). Then, on npmjs.com, package settings,
   "Trusted publisher", GitHub Actions: owner `flxgde`, repository `flxg-ui`, workflow file `ci.yml` (with extension,
   case-sensitive, no environment) – or `npm trust github @flxgde/ui --file ci.yml --repo flxgde/flxg-ui
--allow-publish` (needs npm >= 11.15.0 and 2FA). npm does not validate the entry when saving; an entry that has not
   seen a successful publish expires after 2 days (docs.npmjs.com/trusted-publishers, "Trusted publisher
   configuration expiry"; GitHub changelog 2026-10-02), so do this right before the first tagged release (0.1.1 or later) and re-create it if it
   expired. Every later version is published by CI via OIDC (npm >= 11.5.1, Node >= 22.14, `id-token: write`,
   GitHub-hosted runner, provenance automatic for public repos). The repository must be **public**: npm rejects a
   publish with provenance from a private repository (E422, seen with 0.1.1 on 2026-12-06; the repo is public since). No `NPM_TOKEN` secret exists or is needed;
   `repository.url` in `projects/ui/package.json` must match the GitHub repository (it does). Alternative to the
   manual publish: skip it, tag `v0.1.0` and temporarily publish with a granular token – not recommended (owner
   2026-11-30: manual first publish). Pushing the tag `v0.1.0` afterwards is fine: CI skips a version that is already
   on npm.
3. **Name the docs host** (target and access) for the `deploy-docs` placeholder job in `ci.yml`: transfer method, target directory, secrets, and the sub path if any (`DOCS_BASE_PATH`). CI already builds the docs per tag (artifact `docs-vX.Y`, tree `vX.Y/` plus root files and `versions.json` for the latest release); only the upload is missing. Try the build locally with `npm run prebuild && node scripts/build-docs.mjs v0.1.0 /tmp/docs-site`.
4. **Optional, not urgent: rename the local folder** `flxg-utils` to `flxg-ui` when no Claude session or dev server
   runs in it. Claude Code keys its project memory by the folder path, so copy
   `~/.claude/projects/-home-flxgde-dev-flxg-utils/` to `~/.claude/projects/-home-flxgde-dev-flxg-ui/` first.

## Release procedure

1. Make sure `main` is clean and `npm run lint`, `npm test` and `npm run build` pass (the build includes the tarball
   check `scripts/check-package.mjs`).
2. Bump `version` in `projects/ui/package.json` (semver; prerelease such as `0.2.0-next.1` publishes with the npm
   tag `next`).
3. Add an entry at the top of `projects/ui/CHANGELOG.md` in the existing style: `## X.Y.Z (YYYY-MM-DD)`, then Features,
   Bug Fixes and Breaking Changes as needed, short, no commit list. It ships in the package.
4. Commit: `git commit -am "chore(release): X.Y.Z"`.
5. Tag and push: `git tag vX.Y.Z && git push origin main vX.Y.Z`. The tag must equal the version in
   `projects/ui/package.json`; CI fails otherwise, and skips the publish when that version is already on npm.
6. Watch the CI run. After it publishes, check https://www.npmjs.com/package/@flxgde/ui (version, provenance badge,
   README) and install it once in a scratch project.

A published version cannot be replaced. Fix problems with a new patch version (`npm deprecate` the broken one if
needed).
