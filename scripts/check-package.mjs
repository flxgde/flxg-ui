// Checks the contents of the npm tarball of the built library (docs/plans/release-0.1.md, step 1).
// Runs `npm pack --dry-run --json` in dist/ui (nothing is written) and fails when
//  - a file that must not be published is in the tarball (specs, schematic `testing/` fixtures, `tmp/`,
//    `.tsbuildinfo`, TypeScript sources),
//  - a required file or folder is missing,
//  - package.json lacks a field npm shows on the package page (name, version, license, repository, ...).
// Part of `npm run build:ui`, needs a library build.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

const DIST = 'dist/ui';
if (!existsSync(`${DIST}/package.json`)) {
  console.error(
    `check-package: ${DIST}/package.json not found, build the library first (npm run build:ui)`,
  );
  process.exit(1);
}

const forbidden = [
  [/\.spec\.[cm]?[jt]s(\.map)?$/, 'spec file'],
  [/(^|\/)testing\//, 'testing fixture'],
  [/(^|\/)tmp\//, 'tmp folder'],
  [/\.tsbuildinfo$/, 'tsbuildinfo'],
  [/(?<!\.d)\.ts$/, 'TypeScript source (only .d.ts is allowed)'],
  [/(^|\/)node_modules\//, 'node_modules'],
];
const required = [
  'LICENSE',
  'README.md',
  'package.json',
  'schematics/collection.json',
  'schematics/package.json',
  'resources/best-practices.md',
  'resources/components/index.md',
  'resources/guides/migration.md',
  'styles/theme.css',
  'styles/themes/relief.css',
  'styles/themes/soft.css',
  'styles/themes/sharp.css',
  'fesm2022/flxgde-ui.mjs',
  'types/flxgde-ui.d.ts',
];
// CHANGELOG.md is required once release-0.1.md step 2 exists.
if (existsSync('projects/ui/CHANGELOG.md')) required.push('CHANGELOG.md');
const requiredFields = [
  'name',
  'version',
  'description',
  'license',
  'repository',
  'homepage',
  'bugs',
  'peerDependencies',
];

const raw = JSON.parse(
  execFileSync('npm', ['pack', '--dry-run', '--json'], { cwd: DIST, encoding: 'utf8' }),
);
const info = Array.isArray(raw) ? raw[0] : Object.values(raw)[0]; // npm 12 keys the result by package name
const files = info.files.map((f) => f.path);
const problems = [];

for (const file of files) {
  for (const [pattern, why] of forbidden) {
    if (pattern.test(file)) problems.push(`unexpected file in tarball: ${file} (${why})`);
  }
}
for (const path of required) {
  const found = path.endsWith('/') ? files.some((f) => f.startsWith(path)) : files.includes(path);
  if (!found) problems.push(`missing in tarball: ${path}`);
}
const pkg = JSON.parse(readFileSync(`${DIST}/package.json`, 'utf8'));
for (const field of requiredFields) {
  if (!pkg[field]) problems.push(`package.json: "${field}" is missing`);
}
const deps = Object.keys(pkg.dependencies ?? {});
if (deps.length !== 1 || deps[0] !== 'tslib') {
  problems.push(
    `package.json: dependencies must be exactly tslib, found: ${deps.join(', ') || 'none'}`,
  );
}

if (problems.length) {
  console.error('check-package: problems found\n' + problems.map((p) => `  - ${p}`).join('\n'));
  process.exit(1);
}
const kb = (n) => `${(n / 1024).toFixed(0)} kB`;
console.log(
  `check-package: ${info.id} ok, ${files.length} files, tarball ${kb(info.size)}, unpacked ${kb(info.unpackedSize)}`,
);
