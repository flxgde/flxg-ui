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
const SKIPPED = ['schematics', 'styles', 'resources', 'private'];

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

const SIGNALS = ['input', 'model', 'output'];
const REJECTED_DECORATORS = ['Input', 'Output'];
const where = (node) => {
  const source = node.getSourceFile();
  return `${source.fileName}:${source.getLineAndCharacterOfPosition(node.getStart()).line + 1}`;
};
const unreadable = (node, why) => {
  throw new Error(`build-schematic-api: ${where(node)}: ${why}`);
};
const compare = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

/** The signal API called by `init` (`input()`, `input.required()`, `model()`, `output()`), else undefined. */
function signalCall(init) {
  if (!init || !ts.isCallExpression(init)) return undefined;
  const callee = init.expression;
  const required = ts.isPropertyAccessExpression(callee) && callee.name.text === 'required';
  const name = ts.isPropertyAccessExpression(callee) ? callee.expression : callee;
  if (!ts.isIdentifier(name)) return undefined;
  if (name.text === 'outputFromObservable')
    unreadable(init, 'outputFromObservable() is not supported');
  if (!SIGNALS.includes(name.text)) return undefined;
  return { kind: name.text, required };
}

/**
 * `{ kind, alias? }` for a signal member. Signatures (Angular 21): `input(initialValue, opts?)`,
 * `input.required(opts?)`, `model(initialValue, opts?)`, `model.required(opts?)`, `output(opts?)`: the options
 * object is the argument after the initial value, if there is one.
 */
function signalOf(init) {
  const call = signalCall(init);
  if (!call) return undefined;
  const index = call.kind === 'output' || call.required ? 0 : 1;
  const options = init.arguments[index];
  let alias;
  if (options && ts.isObjectLiteralExpression(options)) {
    const value = property(options, 'alias');
    if (value && !ts.isStringLiteralLike(value))
      unreadable(value, 'alias must be a string literal');
    alias = value?.text;
  }
  return { kind: call.kind, alias };
}

/** Public template name of a `hostDirectives` `inputs` / `outputs` entry (`'a: b'` exposes `b`). */
const exposed = (entry) => (entry.includes(':') ? entry.split(':')[1] : entry).trim();

/** Parses every class of the given files: name, base class, selector, own signals, host directives. */
export function parseClasses(paths) {
  const classes = new Map();
  for (const path of paths) {
    const source = ts.createSourceFile(
      path,
      readFileSync(path, 'utf8'),
      ts.ScriptTarget.Latest,
      true,
    );
    ts.forEachChild(source, function visit(node) {
      if (ts.isClassDeclaration(node) && node.name) {
        if (classes.has(node.name.text)) unreadable(node, `duplicate class name ${node.name.text}`);
        classes.set(node.name.text, describe(node));
      } else ts.forEachChild(node, visit);
    });
  }
  return classes;
}

function describe(node) {
  const info = { selector: undefined, base: undefined, inputs: [], outputs: [], hosts: [] };
  const base = node.heritageClauses?.find((h) => h.token === ts.SyntaxKind.ExtendsKeyword)
    ?.types[0];
  if (base && !ts.isIdentifier(base.expression))
    unreadable(base, 'base class must be a plain identifier');
  info.base = base?.expression.text;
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
    for (const d of ts.canHaveDecorators(member) ? (ts.getDecorators(member) ?? []) : []) {
      const callee = ts.isCallExpression(d.expression) ? d.expression.expression : d.expression;
      if (ts.isIdentifier(callee) && REJECTED_DECORATORS.includes(callee.text))
        unreadable(d, `@${callee.text} is not supported (signal API only)`);
    }
    if (ts.isConstructorDeclaration(member)) {
      ts.forEachChild(member, function visit(n) {
        if (ts.isBinaryExpression(n) && signalCall(n.right))
          unreadable(n, 'signal assigned in the constructor');
        ts.forEachChild(n, visit);
      });
    }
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

const sorted = (object) =>
  Object.fromEntries(Object.entries(object).sort(([a], [b]) => compare(a, b)));

/**
 * `{ elements, directives }`: plain element selectors (`fx-tag`) and attribute selectors (`[fxTooltip]`,
 * `button[fxButton]`, keyed by the attribute) with their inputs and outputs; keys and names sorted.
 * Other selector shapes (several attributes, `:not()`) are ignored, duplicate selectors throw.
 */
export function collectApi(paths, privatePaths = []) {
  // `@flxgde/ui/private` classes are base classes only: they resolve `extends` but emit no selector.
  const hidden = new Set(parseClasses(privatePaths).keys());
  const classes = parseClasses([...paths, ...privatePaths]);
  const api = { elements: {}, directives: {} };
  for (const [name, info] of classes) {
    if (hidden.has(name)) continue;
    for (const part of (info.selector ?? '').split(',').map((s) => s.trim())) {
      const attribute = /^(?:[a-z][\w-]*)?\[(\w+)\]$/.exec(part)?.[1];
      const group = attribute ? 'directives' : /^[a-z][\w-]*$/.test(part) ? 'elements' : undefined;
      if (!group) continue;
      const key = attribute ?? part;
      if (api[group][key] && api[group][key].owner !== name)
        throw new Error(`build-schematic-api: duplicate selector ${part} (${name})`);
      const { inputs, outputs } = membersOf(classes, name);
      api[group][key] = {
        owner: name,
        inputs: [...inputs].sort(compare),
        outputs: [...outputs].sort(compare),
      };
    }
  }
  const strip = (group) =>
    sorted(
      Object.fromEntries(
        Object.entries(group).map(([k, { inputs, outputs }]) => [k, { inputs, outputs }]),
      ),
    );
  return { elements: strip(api.elements), directives: strip(api.directives) };
}

async function render({ elements, directives }) {
  const prettier = await import('prettier');
  const body = [
    '// Generated by scripts/build-schematic-api.mjs from the library sources; do not edit.',
    "import type { ElementApi } from './types';",
    '',
    '/** Template names of the inputs and outputs of every @flxgde/ui element selector. */',
    `export const fxApi: Readonly<Record<string, ElementApi>> = ${JSON.stringify(elements)};`,
    '',
    '/** Same for the attribute directives (`fxTooltip`, `fxInput`, ...), keyed by their attribute. */',
    `export const fxDirectives: Readonly<Record<string, ElementApi>> = ${JSON.stringify(directives)};`,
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
  const privatePaths = files(join(lib, 'private')).filter(
    (f) => f.endsWith('.ts') && !f.endsWith('.spec.ts'),
  );
  const text = await render(collectApi(paths, privatePaths));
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
