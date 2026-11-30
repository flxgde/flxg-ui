# Releasing @flxgde/ui

Nothing here is automated beyond CI: the agents never publish, tag or push. CI (`.github/workflows/ci.yml`) builds,
tests and publishes on a pushed tag `vX.Y.Z` (publishing via npm trusted publishing is set up in release plan step 3,
see `docs/plans/release-0.1.md`).

## One-time owner steps (outside the repo)

Do them in this order, because npm binds a trusted publisher to the repository name.

1. **Rename the GitHub repository** `flxgde/flxg-utils` to `flxgde/flxg-ui` (Settings, General). GitHub redirects the
   old URL. Then update the local remote:
   `git remote set-url origin git@github.com:flxgde/flxg-ui.git`
2. **Configure the trusted publisher on npmjs.com** for `@flxgde/ui`: package settings, "Trusted publisher", GitHub
   Actions, owner `flxgde`, repository `flxg-ui`, workflow file `ci.yml` (no environment). A package that does not
   exist yet may need a first manual publish or a pending trusted publisher, as the current npm docs describe
   (docs.npmjs.com, "Trusted publishers"). No `NPM_TOKEN` secret is needed afterwards.
3. **Name the docs host** (target and access) for the `deploy-docs` placeholder job added in release plan step 4.
4. **Optional, not urgent: rename the local folder** `flxg-utils` to `flxg-ui` when no Claude session or dev server
   runs in it. Claude Code keys its project memory by the folder path, so copy
   `~/.claude/projects/-home-flxg-flxgde-flxg-utils/` to `~/.claude/projects/-home-flxg-flxgde-flxg-ui/` first.

## Release procedure

1. Make sure `main` is clean and `npm run lint`, `npm test` and `npm run build` pass (the build includes the tarball
   check `scripts/check-package.mjs`).
2. Bump `version` in `projects/ui/package.json` (semver; prerelease such as `0.2.0-next.1` publishes with the npm
   tag `next`).
3. Add an entry at the top of `projects/ui/CHANGELOG.md` in the existing style: `## X.Y.Z`, then Features,
   Bug Fixes and Breaking Changes as needed, short, no commit list. It ships in the package.
4. Commit: `git commit -am "chore(release): X.Y.Z"`.
5. Tag and push: `git tag vX.Y.Z && git push origin main vX.Y.Z`. The tag must equal the version in
   `projects/ui/package.json`; CI fails otherwise (release plan step 3).
6. Watch the CI run. After it publishes, check https://www.npmjs.com/package/@flxgde/ui (version, provenance badge,
   README) and install it once in a scratch project.

A published version cannot be replaced. Fix problems with a new patch version (`npm deprecate` the broken one if
needed).
