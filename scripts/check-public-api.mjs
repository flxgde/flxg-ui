// Guards the public API cut (docs/plans/api-cut.md). Part of `npm run lint`.
//  1. no `export *` in an entry point barrel (projects/ui/**/index.ts, projects/ui/src/public-api.ts),
//  2. no public .d.ts (dist/ui/types/flxgde-ui*.d.ts, not flxgde-ui-private) declares a symbol it does not export (the
//     generated d.ts of an exported class references it, so a consumer sees a dangling name) or imports
//     `@flxgde/ui/private`. Needs a library build: skipped with a note when dist/ui/types is missing, required
//     (`--require-types`) by `npm run build:ui`, which runs it right after `ng build ui`. A stale dist can give
//     stale results, rebuild first.
//  3. nothing in projects/showcase imports `@flxgde/ui/private` (the showcase uses the public API only, like an app).
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const LIB = 'projects/ui';
const SHOWCASE = 'projects/showcase';
const TYPES = 'dist/ui/types';

const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const path = join(dir, e.name);
    if (e.isDirectory()) return e.name === 'node_modules' ? [] : walk(path);
    return [path];
  });

const problems = [];

// 1
const barrels = walk(LIB).filter(
  (f) =>
    (f.endsWith('/index.ts') || f.endsWith('/src/public-api.ts')) && !f.includes('/schematics/'),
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

// 2
let typeFiles = [];
if (existsSync(TYPES)) {
  typeFiles = readdirSync(TYPES).filter(
    (f) => /^flxgde-ui(-.+)?\.d\.ts$/.test(f) && f !== 'flxgde-ui-private.d.ts',
  );
  if (!typeFiles.length && process.argv.includes('--require-types')) {
    problems.push(`${TYPES} contains no flxgde-ui*.d.ts files – run \`ng build ui\` first`);
  }
  for (const name of typeFiles) {
    const text = readFileSync(join(TYPES, name), 'utf8');
    const exported = new Set();
    for (const m of text.matchAll(/^export (?:type )?\{([^}]*)\}/gms)) {
      for (const part of m[1].split(',')) {
        // `export { A as B }` exports the local declaration A
        const id = part
          .trim()
          .replace(/^type\s+/, '')
          .split(/\s+as\s+/)[0];
        if (id) exported.add(id);
      }
    }
    for (const m of text.matchAll(/^export declare (?:abstract |const )?\w+ (\w+)/gm))
      exported.add(m[1]);
    const declared = [
      ...text.matchAll(
        /^declare (?:abstract |const )?(?:class|const|let|var|function|interface|type|enum|namespace) (\w+)/gm,
      ),
    ].map((m) => m[1]);
    const leaked = declared.filter((id) => !exported.has(id));
    if (leaked.length) {
      const shown = leaked.slice(0, 5).join(', ') + (leaked.length > 5 ? ', …' : '');
      problems.push(
        `${TYPES}/${name}: ${leaked.length} declaration(s) referenced but not exported (${shown}) – export the type or do not expose it in a public signature`,
      );
    }
    if (/(?:from\s*|import\s*\(\s*)['"]@flxgde\/ui\/private['"]/.test(text)) {
      problems.push(
        `${TYPES}/${name}: references @flxgde/ui/private – a consumer cannot resolve it as API`,
      );
    }
  }
} else if (process.argv.includes('--require-types')) {
  problems.push(`${TYPES} is missing – run \`ng build ui\` first`);
} else {
  console.log('public API: check 2 skipped (no dist/ui/types, run `npm run build:ui` first)');
}

// 3
for (const file of walk(SHOWCASE).filter((f) => /\.(ts|html|md)$/.test(f))) {
  readFileSync(file, 'utf8')
    .split('\n')
    .forEach((line, i) => {
      if (line.includes('@flxgde/ui/private')) {
        problems.push(`${file}:${i + 1}: the showcase must not use @flxgde/ui/private (internal)`);
      }
    });
}

if (problems.length) {
  console.error(`Public API check failed:\n${problems.map((p) => `  - ${p}`).join('\n')}`);
  process.exit(1);
}
console.log(
  `public API: ${barrels.length} barrels checked, no export *, ${typeFiles.length} public d.ts files checked, showcase free of @flxgde/ui/private`,
);
