import { elements, fxApi, fxDirectives, inputs, outputs } from '../mapping';
import { applies, todoText, type ElementInfo } from './match';
import { ANGULAR_DIRECTIVES, EVENTS, NATIVE } from './native-names';

/** One binding of a migrated element: the name as written after migration and how it is written. */
export interface Binding {
  kind: 'static' | 'input' | 'output';
  /** Name without `[` / `(`; for an input row that was renamed already the new name. */
  name: string;
  /** Opening and closing brackets as written: `[` `]`, `(` `)`, `[(` `)]` or empty. */
  open: string;
}

/** Elements that are the target of an element row: only these are checked (also on a re-run). */
const targets = new Set(elements.flatMap((row) => (row.replaceWith ? [row.replaceWith] : [])));

const isKnownName = (b: Binding, present: ReadonlySet<string>, info: ElementInfo): boolean => {
  const name = b.name.replace(/^(window|document|body):/, '');
  if (/^(attr|class|style|animate)\.|^@|^aria-|^data-|^i18n-/.test(name)) return true;
  if (b.kind === 'output' && EVENTS.has(name.split('.')[0])) return true;
  if (ANGULAR_DIRECTIVES.has(name) || name in fxDirectives) return true;
  // Inputs / outputs of an `fx*` attribute directive that is on the element.
  for (const attribute of present) {
    const api = fxDirectives[attribute];
    if (api && (b.kind === 'output' ? api.outputs : api.inputs).includes(name)) return true;
  }
  if (b.kind === 'output') return false;
  if (name === 'name') return info.attrs.has('ngModel') || info.attrs.has('formControlName');
  return NATIVE.has(name);
};

const escape = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** True when the TODO of an element row for this target already names the binding (in backticks). */
function mentionedByElementTodo(name: string, tag: string): boolean {
  const mention = new RegExp('`[^`]*(?<![\\w-])' + escape(name) + '(?![\\w-])[^`]*`');
  return elements.some(
    (row) =>
      row.replaceWith === tag &&
      row.todo &&
      !row.todoWhenTemplate &&
      mention.test(todoText(row.todo)),
  );
}

/**
 * True when a mapping row (TODO, or a rename skipped because the target name exists) already reports the name
 * for the element; keeps re-runs stable. Rows limited to attributes need one of them on the element.
 */
function coveredByRow(
  b: Binding,
  tag: string,
  present: ReadonlySet<string>,
  info: ElementInfo,
): boolean {
  const spellings = elements.filter((e) => e.replaceWith === tag).map((e) => e.replace);
  const rows = b.kind === 'output' ? outputs : inputs;
  const probe: ElementInfo = { name: tag, attrs: new Set([...info.attrs, ...present]) };
  return rows.some((row) => {
    if (row.replace !== b.name || !(row.todo || row.todoWithEvent || row.replaceWith)) return false;
    const limit = row.limitedTo;
    if (!limit.elements && !limit.attributes) return true;
    return (
      !!limit.elements?.some((e) => spellings.includes(e)) ||
      (!!limit.attributes && applies({ attributes: limit.attributes }, probe))
    );
  });
}

const display = (b: Binding): string =>
  '`' + b.open + b.name + ({ '[': ']', '(': ')', '[(': ')]' }[b.open] ?? '') + '`';

/**
 * The TODO for the bindings of a migrated element that @flxgde/ui does not know (neither an input / output of
 * the element, nor native, nor a directive, nor covered by a mapping row or the element's own TODO). `tag` is
 * the element name after migration; `present` the final attribute names on the element. `undefined` when
 * nothing is unknown or the element is not checked (attribute directives on native elements are not).
 */
export function unknownBindingsNote(
  tag: string,
  bindings: Binding[],
  present: ReadonlySet<string>,
  info: ElementInfo,
): string | undefined {
  const api = targets.has(tag) ? fxApi[tag] : undefined;
  if (!api) return undefined;
  const unknown = bindings.filter((b) => {
    const known = b.kind === 'output' ? api.outputs : api.inputs;
    return (
      !known.includes(b.name) &&
      !isKnownName(b, present, info) &&
      !coveredByRow(b, tag, present, info) &&
      !mentionedByElementTodo(b.name, tag)
    );
  });
  const names = [...new Set(unknown.map(display))];
  if (names.length === 0) return undefined;
  const many = names.length > 1;
  const list = many ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0];
  return `${list} ${many ? 'have' : 'has'} no @flxgde/ui equivalent on \`<${tag}>\` – remove ${many ? 'them' : 'it'} or check docs/MIGRATION.md`;
}
