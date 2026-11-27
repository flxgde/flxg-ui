import { FxTreeNode } from '@flxg/ui';

/** Whether `a` and `b` are the same node: identity, else equal `key` (a re-fetched tree keeps its selection). */
export function sameNode(a: FxTreeNode, b: FxTreeNode): boolean {
  return a === b || (a.key !== undefined && a.key === b.key);
}

/** The `selection` value as a list (single: zero or one node). */
export function selectionList(
  selection: FxTreeNode | readonly FxTreeNode[] | null | undefined,
): readonly FxTreeNode[] {
  if (!selection) return [];
  return Array.isArray(selection) ? selection : [selection as FxTreeNode];
}

/** Reads a dotted field path from `data`; `undefined` when a segment is missing. */
export function readField(data: unknown, field: string): unknown {
  let value = data;
  for (const key of field.split('.')) {
    if (value == null) return undefined;
    value = (value as Record<string, unknown>)[key];
  }
  return value;
}

const CONTROLS = 'a[href], button, input, select, textarea, label, [role="checkbox"]';

/** A click on a control inside the row or the end of a text selection must not select the row. */
export function ignoresRowClick(event: Event): boolean {
  return !!(event.target as Element).closest(CONTROLS) || !!window.getSelection()?.toString();
}
