// Compiles the migration schematics (CommonJS, Node only) into dist/ui/schematics.
// Usage: node scripts/build-schematics.mjs [outDir]
import { execFileSync } from 'node:child_process';
import { appendFileSync, cpSync, existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';

const src = 'projects/ui/schematics';
const out = process.argv[2] ?? 'dist/ui/schematics';

// The API table of the library's elements is generated from the sources (committed, checked by `npm run lint`).
execFileSync(process.execPath, ['scripts/build-schematic-api.mjs'], { stdio: 'inherit' });

// tsc never empties outDir: start clean so removed sources leave no stale JS behind.
rmSync(out, { recursive: true, force: true });
execFileSync('npx', ['tsc', '-p', `${src}/tsconfig.schematics.json`, '--outDir', out], {
  stdio: 'inherit',
});
mkdirSync(out, { recursive: true });
for (const file of ['collection.json', 'package.json', 'primeng-migration/schema.json']) {
  cpSync(`${src}/${file}`, `${out}/${file}`);
}

// ng-packagr writes `**/package.json` to dist/ui/.npmignore, which would drop schematics/package.json from the
// tarball; without it the schematics (CommonJS) are loaded as ES modules ("exports is not defined").
const ignore = 'dist/ui/.npmignore';
if (out === 'dist/ui/schematics' && existsSync(ignore)) {
  const text = readFileSync(ignore, 'utf8');
  if (!text.includes('!schematics/package.json'))
    appendFileSync(ignore, (text.endsWith('\n') ? '' : '\n') + '!schematics/package.json\n');
}
