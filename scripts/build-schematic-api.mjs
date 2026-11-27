// Generates the API table of the library's element selectors for the PrimeNG migration schematic
// (projects/ui/schematics/primeng-migration/mapping/fx-api.generated.ts): for every `@Component` /
// `@Directive` with a plain element selector its inputs and outputs as template names (aliases applied,
// `model()` also as `<name>Change`, inherited members and exposed `hostDirectives` included).
// Syntactic (no type checker): members are recognised by their `input()` / `model()` / `output()` call.
// Usage: node scripts/build-schematic-api.mjs [--check]   (--check fails when the committed file is stale)
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';

const lib = 'projects/ui';
const target = 'projects/ui/schematics/primeng-migration/mapping/fx-api.generated.ts';
const SKIPPED = ['schematics', 'styles', 'resources'];

const files = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? files(join(dir, e.name)) : [join(dir, e.name)],
  );

const strings = (node) =>
  node && ts.isArrayLiteralExpression(node)
    ? node.elements.filter(ts.isStringLiteralLike).map((e) => e.text)
    : [];
const property = (object, name) =>
  object.properties.find((p) => ts.isPropertyAssignment(p) && p.name.text === name)?.initializer;

/** `input()`, `input.required()`, `model()`, `output()` call: `{ kind, alias? }`. */
function signalOf(init) {
  if (!init || !ts.isCallExpression(init)) return undefined;
  const callee = init.expression;
  const name = ts.isPropertyAccessExpression(callee) ? callee.expression : callee;
  if (!ts.isIdentifier(name) || !['input', 'model', 'output'].includes(name.text)) return undefined;
  const options = init.arguments.find(ts.isObjectLiteralExpression);
  const alias = options && property(options, 'alias');
  return {
    kind: name.text,
    alias: alias && ts.isStringLiteralLike(alias) ? alias.text : undefined,
  };
}

/** Public template name of a `hostDirectives` `inputs` / `outputs` entry (`'a: b'` exposes `b`). */
const exposed = (entry) => (entry.includes(':') ? entry.split(':')[1] : entry).trim();

/** Parses every class of the given files: name, base class, selector, own signals, host directives. */
export function parseClasses(paths) {
  const classes = new Map();
  for (const path of paths) {
    const source = ts.createSourceFile(path, readFileSync(path, 'utf8'), ts.ScriptTarget.Latest);
    ts.forEachChild(source, function visit(node) {
      if (ts.isClassDeclaration(node) && node.name) classes.set(node.name.text, describe(node));
      else ts.forEachChild(node, visit);
    });
  }
  return classes;
}

function describe(node) {
  const info = { selector: undefined, base: undefined, inputs: [], outputs: [], hosts: [] };
  info.base = node.heritageClauses?.find(
    (h) => h.token === ts.SyntaxKind.ExtendsKeyword,
  )?.types[0].expression.text;
  for (const decorator of ts.getDecorators(node) ?? []) {
    const call = decorator.expression;
    const options = ts.isCallExpression(call) && call.arguments.find(ts.isObjectLiteralExpression);
    if (!options) continue;
    const selector = property(options, 'selector');
    if (selector && ts.isStringLiteralLike(selector)) info.selector = selector.text;
    const hosts = property(options, 'hostDirectives');
    for (const host of hosts && ts.isArrayLiteralExpression(hosts) ? hosts.elements : []) {
      if (!ts.isObjectLiteralExpression(host)) continue;
      info.hosts.push({
        inputs: strings(property(host, 'inputs')).map(exposed),
        outputs: strings(property(host, 'outputs')).map(exposed),
      });
    }
  }
  for (const member of node.members) {
    if (!ts.isPropertyDeclaration(member) || !ts.isIdentifier(member.name)) continue;
    const signal = signalOf(member.initializer);
    if (!signal) continue;
    const name = signal.alias ?? member.name.text;
    if (signal.kind !== 'output') info.inputs.push(name);
    if (signal.kind !== 'input')
      info.outputs.push(signal.kind === 'model' ? name + 'Change' : name);
  }
  return info;
}

/** All inputs / outputs of a class including its base classes and exposed host directive members. */
function membersOf(classes, name, seen = new Set()) {
  const info = classes.get(name);
  const result = { inputs: new Set(), outputs: new Set() };
  if (!info || seen.has(name)) return result;
  seen.add(name);
  const add = (from) => {
    from.inputs.forEach((n) => result.inputs.add(n));
    from.outputs.forEach((n) => result.outputs.add(n));
  };
  add(info);
  info.hosts.forEach(add);
  if (info.base) add(membersOf(classes, info.base, seen));
  return result;
}

/** `{ 'fx-tag': { inputs, outputs } }` for every plain element selector, keys and names sorted. */
export function collectApi(paths) {
  const classes = parseClasses(paths);
  const api = {};
  for (const [name, info] of classes) {
    for (const part of (info.selector ?? '').split(',').map((s) => s.trim())) {
      if (!/^[a-z][\w-]*$/.test(part)) continue;
      const { inputs, outputs } = membersOf(classes, name);
      api[part] = { inputs: [...inputs].sort(), outputs: [...outputs].sort() };
    }
  }
  return Object.fromEntries(Object.entries(api).sort(([a], [b]) => a.localeCompare(b)));
}

async function render(api) {
  const prettier = await import('prettier');
  const body = [
    '// Generated by scripts/build-schematic-api.mjs from the library sources; do not edit.',
    "import type { ElementApi } from './types';",
    '',
    '/** Template names of the inputs and outputs of every @flxg/ui element selector. */',
    `export const fxApi: Readonly<Record<string, ElementApi>> = ${JSON.stringify(api)};`,
  ].join('\n');
  const options = (await prettier.resolveConfig(target)) ?? {};
  return prettier.format(body, { ...options, parser: 'typescript' });
}

async function main() {
  const entries = readdirSync(lib, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !SKIPPED.includes(e.name))
    .map((e) => join(lib, e.name));
  const paths = entries
    .flatMap(files)
    .filter((f) => f.endsWith('.ts') && !f.endsWith('.spec.ts') && !f.endsWith('.d.ts'));
  const text = await render(collectApi(paths));
  if (process.argv.includes('--check')) {
    if (readFileSync(target, 'utf8') !== text) {
      console.error(`${target} is stale: run \`node scripts/build-schematic-api.mjs\`.`);
      process.exit(1);
    }
    return;
  }
  writeFileSync(target, text);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
