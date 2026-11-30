// Checks the PrimeNG migration mapping (projects/ui/schematics/primeng-migration/mapping) against
// the library sources and docs/MIGRATION.md. Part of `npm run lint`.
//  1. every target symbol is exported by its @flxgde/ui entry point,
//  2. every target element / attribute is a selector of the library, renamed inputs / outputs exist,
//  3. every `todo` id exists and every todo is used by a row,
//  4. every PrimeNG module, element and attribute named in MIGRATION.md has a mapping row or TODO.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import ts from 'typescript';

const lib = 'projects/ui';
const errors = [];
const fail = (message) => errors.push(message);

// The generated API table must match the library (build-schematics regenerates it below, so check first).
try {
  execFileSync(process.execPath, ['scripts/build-schematic-api.mjs', '--check'], {
    stdio: 'inherit',
  });
} catch {
  process.exit(1);
}

const out = mkdtempSync(join(tmpdir(), 'fx-mapping-'));
let map;
try {
  try {
    execFileSync(process.execPath, ['scripts/build-schematics.mjs', out], { stdio: 'inherit' });
  } catch {
    console.error(
      'Migration mapping check failed: compiling the schematics (tsc) failed, see above.',
    );
    process.exit(1);
  }
  map = createRequire(import.meta.url)(join(out, 'primeng-migration/mapping/index.js'));
} finally {
  rmSync(out, { recursive: true, force: true });
}

// --- library facts -----------------------------------------------------------------------------
const files = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? files(join(dir, e.name)) : [join(dir, e.name)],
  );
const entries = readdirSync(lib, { withFileTypes: true })
  .filter(
    (e) => e.isDirectory() && !['schematics', 'styles', 'resources', 'private'].includes(e.name),
  )
  .map((e) => e.name);
const sources = (entry) =>
  files(join(lib, entry)).filter((f) => /\.(ts|html)$/.test(f) && !f.endsWith('.spec.ts'));

const elementEntry = new Map(); // fx element selector -> entry
const attributeEntry = new Map(); // fx attribute name -> entry
const text = new Map(); // entry -> concatenated sources
for (const entry of entries) {
  let all = '';
  for (const file of sources(entry)) {
    const src = readFileSync(file, 'utf8');
    all += src;
    const selectors = [...src.matchAll(/(?:selector:\s*|\bselect=)(['"`])([\s\S]*?)\1/g)]
      .flatMap((m) => m[2].split(','))
      .map((s) => s.trim());
    for (const selector of selectors) {
      const tag = selector.match(/^[a-z][\w-]*/)?.[0];
      if (tag) elementEntry.set(tag, entry);
      for (const [, attr] of selector.matchAll(/\[(\w+)/g)) attributeEntry.set(attr, entry);
    }
  }
  text.set(entry, all);
}

const tsconfig = ts.readConfigFile('tsconfig.json', ts.sys.readFile).config.compilerOptions;
const options = { ...ts.convertCompilerOptionsFromJson(tsconfig, '.').options, noEmit: true };
/** `src` is the core entry point `@flxgde/ui` (`src/public-api.ts`). */
const indexOf = (entry) => join(lib, entry, entry === 'src' ? 'public-api.ts' : 'index.ts');
const program = ts.createProgram(
  entries.map(indexOf).filter((f) => ts.sys.fileExists(f)),
  options,
);
const checker = program.getTypeChecker();
const exportsOf = new Map();
function exported(entry) {
  if (!exportsOf.has(entry)) {
    const file = program.getSourceFile(indexOf(entry));
    const symbol = file && checker.getSymbolAtLocation(file);
    exportsOf.set(
      entry,
      new Set(symbol ? checker.getExportsOfModule(symbol).map((s) => s.name) : []),
    );
  }
  return exportsOf.get(entry);
}

// --- checks --------------------------------------------------------------------------------------
const todoIds = new Set(map.todos.map((t) => t.id));
const usedTodos = new Set();
const need = (todo, where) => {
  if (!todo) return;
  usedTodos.add(todo);
  if (!todoIds.has(todo)) fail(`${where}: unknown todo "${todo}"`);
};
const entryOf = (to) => (to === '@flxgde/ui' ? 'src' : to.replace('@flxgde/ui/', ''));

function checkSymbol(name, to, where) {
  if (!name) return;
  if (!entries.includes(entryOf(to))) fail(`${where}: no entry point "${to}"`);
  else if (!exported(entryOf(to)).has(name)) fail(`${where}: ${to} does not export ${name}`);
}
for (const m of map.modules) {
  const where = `modules ${m.replace}`;
  checkSymbol(m.bundle, m.to, where);
  checkSymbol(m.module, m.to, where);
  if (!m.bundle && !m.todo) fail(`${where}: dropped import needs a todo`);
  need(m.todo, where);
}
for (const s of [...map.components, ...map.symbols]) {
  const where = `symbol ${s.replace}`;
  if (s.replaceWith) checkSymbol(s.replaceWith, s.to, where);
  else if (!s.todo) fail(`${where}: no replacement and no todo`);
  need(s.todo, where);
}
for (const e of map.elements) {
  const where = `element ${e.replace}`;
  if (e.replaceWith && !elementEntry.has(e.replaceWith))
    fail(`${where}: no selector ${e.replaceWith}`);
  if (!e.replaceWith && !e.todo) fail(`${where}: no replacement and no todo`);
  need(e.todo, where);
}
for (const a of map.attributes) {
  const where = `attribute ${a.replace}`;
  if (a.replaceWith && !attributeEntry.has(a.replaceWith))
    fail(`${where}: no selector ${a.replaceWith}`);
  if (!a.replaceWith && !a.todo) fail(`${where}: no replacement and no todo`);
  need(a.todo, where);
}
for (const t of map.templateMappings) {
  if (!attributeEntry.has(t.replaceWith))
    fail(`template ${t.replace}: no selector ${t.replaceWith}`);
}

/** The library entry point that implements a PrimeNG element or attribute, via the mapping. */
function entryFor(limitedTo) {
  const el = limitedTo.elements?.map((n) => map.elements.find((e) => e.replace === n)?.replaceWith);
  const at = limitedTo.attributes?.map(
    (n) => map.attributes.find((a) => a.replace === n)?.replaceWith,
  );
  return [
    ...(el ?? []).map((n) => elementEntry.get(n)),
    ...(at ?? []).map((n) => attributeEntry.get(n)),
  ];
}
function hasMember(entry, name) {
  const t = text.get(entry);
  const model = name.replace(/Change$/, '');
  return (
    new RegExp(`(?:readonly|protected)\\s+${name}\\s*=\\s*(?:input|model|output)`).test(t) ||
    new RegExp(`alias:\\s*'${name}'`).test(t) ||
    (name !== model && new RegExp(`(?:readonly|protected)\\s+${model}\\s*=\\s*model`).test(t))
  );
}
for (const [kind, rows] of [
  ['input', map.inputs],
  ['output', map.outputs],
]) {
  for (const p of rows) {
    const where = `${kind} ${p.replace} on ${JSON.stringify(p.limitedTo)}`;
    need(p.todo, where);
    need(p.todoWithEvent, where);
    if (p.replaceWith === 'class') continue; // generic `styleClass` row
    if (!p.replaceWith) {
      if (!p.todo) fail(`${where}: no replacement and no todo`);
      continue;
    }
    const targets = entryFor(p.limitedTo).filter(Boolean);
    if (!targets.length) fail(`${where}: limitedTo maps to no library element`);
    for (const entry of targets) {
      if (!hasMember(entry, p.replaceWith)) fail(`${where}: ${entry} has no ${p.replaceWith}`);
    }
  }
}

for (const v of map.values) {
  const where = `value ${v.attribute}="${v.replace}"`;
  need(v.todo, where);
  if (!v.replaceWith && !v.todo) fail(`${where}: no replacement and no todo`);
}
for (const id of todoIds) if (!usedTodos.has(id)) fail(`todo "${id}" is not used by any row`);

// --- coverage of docs/MIGRATION.md ---------------------------------------------------------------
const covered = new Set([
  ...map.modules.map((m) => m.replace),
  ...map.elements.map((e) => e.replace),
  ...map.attributes.map((a) => a.replace),
  ...map.inputs.map((i) => i.replace),
  ...map.todos.flatMap((t) => [t.element, t.attribute]),
]);
const docRows = readFileSync('docs/MIGRATION.md', 'utf8')
  .split('\n')
  .filter((l) => l.startsWith('|') && !l.includes('---'))
  .map((l) => l.split(/(?<!\\)\|/)[1] ?? '');
const skip = new Set(['pTemplate']);
for (const cell of docRows) {
  const names = [
    ...[...cell.matchAll(/`([A-Z]\w+Module)`/g)].map((m) => m[1]),
    ...[...cell.matchAll(/<(p-[A-Za-z-]+)/g)].map((m) => m[1]),
    ...[...cell.matchAll(/\b(p[A-Z]\w+)/g)].map((m) => m[1]),
  ].filter((n) => !skip.has(n));
  for (const name of names)
    if (!covered.has(name)) fail(`MIGRATION.md names ${name}: no mapping row or todo`);
}

if (errors.length) {
  console.error(`Migration mapping check failed:\n- ${[...new Set(errors)].join('\n- ')}`);
  process.exit(1);
}
console.log('Migration mapping check passed.');
