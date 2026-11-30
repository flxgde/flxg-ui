// Guards the public API cut (docs/plans/api-cut.md). Part of `npm run lint`.
//  1. no `export *` in an entry point barrel (projects/ui/**/index.ts, projects/ui/src/public-api.ts),
//  2. (added in step 3: public .d.ts files reference no non-exported declaration)
//  3. nothing in projects/showcase imports `@flxg/ui/private` (the showcase uses the public API only, like an app).
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const LIB = 'projects/ui';
const SHOWCASE = 'projects/showcase';

const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const path = join(dir, e.name);
    if (e.isDirectory()) return e.name === 'node_modules' ? [] : walk(path);
    return [path];
  });

// Secondary entry points still use `export *` until step 2 of the plan; step 2 sets this to true (and deletes the flag).
const ENFORCE_SECONDARY_BARRELS = false;

const problems = [];

// 1
const barrels = walk(LIB).filter(
  (f) =>
    (f.endsWith('/index.ts') || f.endsWith('/src/public-api.ts')) &&
    !f.includes('/schematics/') &&
    (ENFORCE_SECONDARY_BARRELS || f.endsWith('/src/public-api.ts') || f.includes('/private/')),
);
for (const file of barrels) {
  readFileSync(file, 'utf8')
    .split('\n')
    .forEach((line, i) => {
      if (/^\s*export(\s+type)?\s*\*/.test(line)) {
        problems.push(`${file}:${i + 1}: \`export *\` – export explicitly (docs/plans/api-cut.md)`);
      }
    });
}

// 3
for (const file of walk(SHOWCASE).filter((f) => /\.(ts|html|md)$/.test(f))) {
  readFileSync(file, 'utf8')
    .split('\n')
    .forEach((line, i) => {
      if (line.includes('@flxg/ui/private')) {
        problems.push(`${file}:${i + 1}: the showcase must not use @flxg/ui/private (internal)`);
      }
    });
}

if (problems.length) {
  console.error(`Public API check failed:\n${problems.map((p) => `  - ${p}`).join('\n')}`);
  process.exit(1);
}
const skipped = ENFORCE_SECONDARY_BARRELS
  ? 0
  : walk(LIB).filter(
      (f) => f.endsWith('/index.ts') && !f.includes('/schematics/') && !f.includes('/private/'),
    ).length;
console.log(
  `public API: ${barrels.length} barrels checked${skipped ? ` (${skipped} secondary barrels skipped until step 2)` : ''}, no export *, showcase free of @flxg/ui/private`,
);
