import { attributes, inputs, outputs, todos, values } from '../mapping';
import type { LimitedTo, PropertyMapping } from '../mapping';

/** What the rules need to know about one element (PrimeNG names). */
export interface ElementInfo {
  name: string;
  /** Raw attribute names as written: `pTooltip`, `severity`, `styleClass`, ... */
  attrs: Set<string>;
}

/** True when the row applies to the element (`elements` or `attributes` of `limitedTo`). */
export function applies(limited: LimitedTo, el: ElementInfo): boolean {
  if (!limited.elements && !limited.attributes) return true;
  return (
    !!limited.elements?.includes(el.name) || !!limited.attributes?.some((a) => el.attrs.has(a))
  );
}

export function todoText(id: string): string {
  return todos.find((todo) => todo.id === id)?.text ?? id;
}

export function findProperty(
  table: PropertyMapping[],
  name: string,
  el: ElementInfo,
): PropertyMapping | undefined {
  return table.find((row) => row.replace === name && applies(row.limitedTo, el));
}

export const findInput = (name: string, el: ElementInfo) => findProperty(inputs, name, el);
export const findOutput = (name: string, el: ElementInfo) => findProperty(outputs, name, el);
export const findAttribute = (name: string) => attributes.find((row) => row.replace === name);
export const findValue = (name: string, value: string, el: ElementInfo) =>
  values.find(
    (row) => row.attribute === name && row.replace === value && applies(row.limitedTo, el),
  );
