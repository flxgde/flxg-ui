import * as ts from 'typescript';
import type { Edit } from './edit';

/** End of the comma that follows `pos` (skipping trivia), or `undefined` when the next token is not a comma. */
function commaEnd(text: string, pos: number): number | undefined {
  const scanner = ts.createScanner(ts.ScriptTarget.ES2022, true, ts.LanguageVariant.Standard, text);
  scanner.resetTokenState(pos);
  return scanner.scan() === ts.SyntaxKind.CommaToken ? scanner.getTokenEnd() : undefined;
}

/** Range of an element with its comma; a line that holds nothing else is removed completely. */
function elementRange(text: string, el: ts.Expression): { pos: number; end: number } {
  let pos = el.getStart();
  let end = commaEnd(text, el.getEnd()) ?? el.getEnd();
  const lineStart = pos - /[ \t]*$/.exec(text.slice(0, pos))![0].length;
  const after = end + /^[ \t]*/.exec(text.slice(end))![0].length;
  const eol = /^\r?\n/.exec(text.slice(after));
  if ((lineStart === 0 || text[lineStart - 1] === '\n') && eol) {
    pos = lineStart;
    end = after + eol[0].length;
  } else {
    end = after;
  }
  return { pos, end };
}

/**
 * Edits for one decorator array. `decisions` maps a migrated element to its new name, or `null` to
 * remove it. A migrated element whose new name is already in the array is removed (no duplicates).
 * Only the element and its comma are removed, comments next to it stay.
 */
export function arrayEdits(
  array: ts.ArrayLiteralExpression,
  decisions: Map<ts.Node, string | null>,
): Edit[] {
  const text = array.getSourceFile().text;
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

  if (els.length > 0 && removed.every(Boolean)) {
    const inner = els.reduce(
      (rest, el) => rest.replace(el.getText(), ''),
      text.slice(array.getStart() + 1, array.getEnd() - 1),
    );
    if (/^[\s,]*$/.test(inner)) {
      return [{ pos: array.getStart() + 1, length: array.getWidth() - 2, text: '' }];
    }
  }

  const lastKept = removed.lastIndexOf(false);
  els.forEach((el, i) => {
    if (!removed[i]) return;
    const { pos, end } = elementRange(text, el);
    edits.push({ pos, length: end - pos, text: '' });
    if (i === lastKept + 1 && lastKept >= 0) {
      // The kept element in front of a removed tail loses its separating comma.
      const from = els[lastKept].getEnd();
      let to = commaEnd(text, from) ?? from;
      if (/^[ \t]*$/.test(text.slice(to, el.getStart()))) to = el.getStart();
      if (to > from) edits.push({ pos: from, length: to - from, text: '' });
    }
  });
  return edits;
}
