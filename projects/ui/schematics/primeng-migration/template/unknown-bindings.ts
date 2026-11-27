import { elements, fxApi, inputs, outputs } from '../mapping';
import type { ElementInfo } from './match';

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

/**
 * Targets whose element row already carries a TODO that describes the manual work (`fx-menu`, `fx-radio`, ...):
 * not checked, the generic TODO would repeat it. Also keeps re-runs stable (the row no longer matches `fx-*`).
 */
const hasElementTodo = new Set(
  elements.flatMap((row) =>
    row.replaceWith && row.todo && !row.todoWhenTemplate ? [row.replaceWith] : [],
  ),
);

/** Static attributes and properties every element has. */
const NATIVE = new Set([
  'class',
  'style',
  'id',
  'role',
  'tabindex',
  'tabIndex',
  'title',
  'hidden',
  'lang',
  'dir',
  'slot',
  'innerHTML',
  'innerText',
  'textContent',
  'i18n',
]);

/** DOM events (the part before the first `.` of `keydown.enter`). */
const EVENTS = new Set([
  'click',
  'dblclick',
  'auxclick',
  'contextmenu',
  'keydown',
  'keyup',
  'keypress',
  'focus',
  'blur',
  'focusin',
  'focusout',
  'input',
  'change',
  'submit',
  'reset',
  'scroll',
  'wheel',
  'resize',
  'load',
  'error',
  'select',
  'copy',
  'cut',
  'paste',
  'mousedown',
  'mouseup',
  'mousemove',
  'mouseenter',
  'mouseleave',
  'mouseover',
  'mouseout',
  'pointerdown',
  'pointerup',
  'pointermove',
  'pointerenter',
  'pointerleave',
  'pointerover',
  'pointerout',
  'pointercancel',
  'touchstart',
  'touchend',
  'touchmove',
  'touchcancel',
  'drag',
  'dragstart',
  'dragend',
  'dragenter',
  'dragleave',
  'dragover',
  'drop',
  'animationstart',
  'animationend',
  'animationiteration',
  'transitionend',
  'toggle',
]);

/** Directives of Angular, forms, router, CDK and the library itself apply to any element. */
const DIRECTIVE = /^(ng|router|cdk|fx|mat|form|p)[A-Z]/;

const isNative = (b: Binding, info: ElementInfo): boolean => {
  const name = b.name.replace(/^(window|document|body):/, '');
  if (/^(attr|class|style|animate)\.|^@|^aria-|^data-|^i18n-/.test(name)) return true;
  if (DIRECTIVE.test(name)) return true;
  if (b.kind === 'output') return EVENTS.has(name.split('.')[0]);
  if (name === 'name') return info.attrs.has('ngModel') || info.attrs.has('formControlName');
  return NATIVE.has(name);
};

/** True when a mapping row (TODO, or a rename that was skipped because the target name exists) already
 * reports this name for the element; keeps re-runs stable. */
function coveredByRow(b: Binding, tag: string): boolean {
  const spellings = elements.filter((e) => e.replaceWith === tag).map((e) => e.replace);
  const rows = b.kind === 'output' ? outputs : inputs;
  return rows.some(
    (row) =>
      row.replace === b.name &&
      (row.todo || row.todoWithEvent || row.replaceWith) &&
      (!row.limitedTo.elements || row.limitedTo.elements.some((e) => spellings.includes(e))),
  );
}

const display = (b: Binding): string =>
  '`' +
  b.open +
  b.name +
  (b.open === '[(' ? ')]' : b.open === '[' ? ']' : b.open === '(' ? ')' : '') +
  '`';

/**
 * The TODO for the bindings of a migrated element that @flxg/ui does not know (neither an input / output of
 * the element, nor native, nor a directive, nor covered by a mapping row with its own TODO). `tag` is the
 * element name after migration; `undefined` when the element is not checked. Attribute directives on native
 * elements (`<input fxInput>`) are not checked: their bindings are mostly native properties.
 */
export function unknownBindingsNote(
  tag: string,
  bindings: Binding[],
  info: ElementInfo,
): string | undefined {
  const api = targets.has(tag) && !hasElementTodo.has(tag) ? fxApi[tag] : undefined;
  if (!api) return undefined;
  const unknown = bindings.filter((b) => {
    const known = b.kind === 'output' ? api.outputs : api.inputs;
    return !known.includes(b.name) && !isNative(b, info) && !coveredByRow(b, tag);
  });
  if (unknown.length === 0) return undefined;
  const names = unknown.map(display);
  const list = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0];
  return `${list} ${names.length > 1 ? 'have' : 'has'} no @flxg/ui equivalent on \`<${tag}>\` – remove ${names.length > 1 ? 'them' : 'it'} or check docs/MIGRATION.md`;
}
