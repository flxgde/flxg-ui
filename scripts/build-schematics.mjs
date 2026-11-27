// Compiles the migration schematics (CommonJS, Node only) into dist/ui/schematics.
// Usage: node scripts/build-schematics.mjs [outDir]
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, rmSync } from 'node:fs';

const src = 'projects/ui/schematics';
const out = process.argv[2] ?? 'dist/ui/schematics';

// tsc never empties outDir: start clean so removed sources leave no stale JS behind.
rmSync(out, { recursive: true, force: true });
execFileSync('npx', ['tsc', '-p', `${src}/tsconfig.schematics.json`, '--outDir', out], {
  stdio: 'inherit',
});
mkdirSync(out, { recursive: true });
for (const file of ['collection.json', 'package.json', 'primeng-migration/schema.json']) {
  cpSync(`${src}/${file}`, `${out}/${file}`);
}
