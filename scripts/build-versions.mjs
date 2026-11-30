// Generates versions.json for the versioned docs from the release tags (vX.Y.Z), newest first.
// Usage: node scripts/build-versions.mjs <output-file> [tag...]   (default tags: `git tag --list 'v*'`)
// Prerelease tags (vX.Y.Z-next.1) are ignored. Patch releases share the docs of their minor version (vX.Y).
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { pathToFileURL } from 'node:url';

const RELEASE_TAG = /^v(\d+)\.(\d+)\.\d+$/;

/** `['v0.1.0', 'v0.1.1', 'v0.2.0-next.1']` -> `{ latest: '0.1', versions: ['0.1'] }`. */
export function docsVersions(tags) {
  const minors = new Map();
  for (const tag of tags) {
    const match = RELEASE_TAG.exec(tag.trim());
    if (match) minors.set(`${match[1]}.${match[2]}`, [Number(match[1]), Number(match[2])]);
  }
  const versions = [...minors.entries()]
    .sort(([, a], [, b]) => b[0] - a[0] || b[1] - a[1])
    .map(([version]) => version);
  return { latest: versions[0] ?? null, versions };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [file, ...given] = process.argv.slice(2);
  if (!file) throw new Error('Usage: node scripts/build-versions.mjs <output-file> [tag...]');
  const tags = given.length
    ? given
    : execFileSync('git', ['tag', '--list', 'v*'], { encoding: 'utf8' }).split('\n');
  const result = docsVersions(tags);
  if (!result.latest) {
    console.error('build-versions: no release tag vX.Y.Z found, cannot build versions.json');
    process.exit(1);
  }
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify(result, null, 2)}\n`);
  console.log(`versions.json: latest ${result.latest}, ${result.versions.join(', ')}`);
}
