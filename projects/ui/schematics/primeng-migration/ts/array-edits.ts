import * as ts from 'typescript';
import type { Edit } from './edit';

/**
 * Edits for one decorator array. `decisions` maps a migrated element to its new name, or `null` to
 * remove it. A migrated element whose new name is already in the array is removed (no duplicates).
 */
export function arrayEdits(
  array: ts.ArrayLiteralExpression,
  decisions: Map<ts.Node, string | null>,
): Edit[] {
  const els = array.elements;
  const seen = new Set<string>();
  for (const el of els) if (ts.isIdentifier(el) && !decisions.has(el)) seen.add(el.text);

  const edits: Edit[] = [];
  const removed: boolean[] = [];
  els.forEach((el, i) => {
    const name = decisions.get(el);
    removed[i] = name === null || (name !== undefined && seen.has(name));
    if (!name || removed[i]) return;
    seen.add(name);
    edits.push({ pos: el.getStart(), length: el.getWidth(), text: name });
  });

  const lastKept = removed.lastIndexOf(false);
  els.forEach((el, i) => {
    if (!removed[i] || i > lastKept) return;
    edits.push({ pos: el.getStart(), length: els[i + 1].getStart() - el.getStart(), text: '' });
  });
  if (lastKept < els.length - 1) {
    const from = lastKept >= 0 ? els[lastKept].getEnd() : els[0].getStart();
    edits.push({ pos: from, length: els[els.length - 1].getEnd() - from, text: '' });
  }
  return edits;
}
