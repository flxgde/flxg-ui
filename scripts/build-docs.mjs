// Builds the showcase for one release tag into a deployable directory:
//   <out>/vX.Y/...   the docs of that minor version (base href <prefix>vX.Y/)
//   <out>/...        the same docs again at the root, when the tag is the latest release (base href <prefix>)
//   <out>/versions.json   only when the tag is the latest release (a backport tag never touches the root)
// Usage: node scripts/build-docs.mjs <tag> <out-dir>
// Env:   DOCS_BASE_PATH  path the docs root is served at, default "/" (e.g. "/ui/" for https://host/ui/).
// Needs the generated docs inputs (`npm run prebuild`: search index, llms files). Never deploys anything.
import { execFileSync } from 'node:child_process';
import { cpSync, copyFileSync, mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { docsVersions } from './build-versions.mjs';

const [tag, outArg] = process.argv.slice(2);
if (!/^v\d+\.\d+\.\d+$/.test(tag ?? '') || !outArg) {
  throw new Error(
    'Usage: node scripts/build-docs.mjs <vX.Y.Z> <out-dir> (prereleases get no docs)',
  );
}
const prefix = (process.env.DOCS_BASE_PATH ?? '/').replace(/^\/?/, '/').replace(/\/?$/, '/');
const out = resolve(outArg);
const [, major, minor] = /^v(\d+)\.(\d+)/.exec(tag);
const version = `${major}.${minor}`;

const tags = execFileSync('git', ['tag', '--list', 'v*'], { encoding: 'utf8' }).split('\n');
const { latest, versions } = docsVersions([...tags, tag]);

function build(baseHref, target) {
  const tmp = mkdtempSync(join(tmpdir(), 'fx-docs-'));
  try {
    execFileSync(
      'npx',
      ['ng', 'build', 'showcase', '--base-href', baseHref, '--output-path', tmp],
      {
        stdio: 'inherit',
      },
    );
    cpSync(join(tmp, 'browser'), target, { recursive: true });
    // Static hosts serve 404.html for unknown paths: deep links then still boot the app (client-side routes).
    copyFileSync(join(target, 'index.html'), join(target, '404.html'));
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
build(`${prefix}v${version}/`, join(out, `v${version}`));
if (version === latest) {
  build(prefix, out);
  writeFileSync(join(out, 'versions.json'), `${JSON.stringify({ latest, versions }, null, 2)}\n`);
}
console.log(`docs for v${version} (latest: ${latest}) in ${out}`);
