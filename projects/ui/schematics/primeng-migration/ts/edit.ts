/** A text edit: `length` characters at `pos` are replaced by `text` (pure insert when `length` is 0). */
export interface Edit {
  pos: number;
  length: number;
  text: string;
}

const TODO_PREFIX = '// TODO(flxg-migration): ';

export function todoComment(text: string): string {
  return TODO_PREFIX + text;
}

/** Line ending of the file (the first one found), used for every inserted or removed line break. */
export function eolOf(source: string): string {
  return source.includes('\r\n') ? '\r\n' : '\n';
}

/** Leading whitespace of the line that contains `pos`. */
export function indentAt(source: string, pos: number): string {
  const lineStart = source.lastIndexOf('\n', pos - 1) + 1;
  return /^[ \t]*/.exec(source.slice(lineStart))![0];
}

/** How far above a TODO position an identical TODO still counts as present (see `hasTodoAbove`). */
const DEDUPE_LINES = 20;

/**
 * True when this TODO is already present above `pos`: directly above the line, or within the lines above
 * it up to the next blank line. The wider window keeps re-runs idempotent after prettier (the Angular CLI runs
 * it on written files) moved code below a TODO that was written above a one-line decorator or array.
 */
export function hasTodoAbove(source: string, pos: number, text: string): boolean {
  const lines = source.slice(0, source.lastIndexOf('\n', pos - 1) + 1).split('\n');
  lines.pop();
  const wanted = todoComment(text);
  for (let i = lines.length - 1; i >= Math.max(0, lines.length - DEDUPE_LINES); i--) {
    const line = lines[i].trim();
    if (line === '') return false;
    if (line === wanted) return true;
  }
  return false;
}

/** Comment lines (with trailing indent) for the TODOs not yet present above `pos`. */
export function todoBlock(
  source: string,
  pos: number,
  texts: string[],
): { block: string; count: number } {
  const fresh = [...new Set(texts)].filter((text) => !hasTodoAbove(source, pos, text));
  const indent = indentAt(source, pos);
  return {
    block: fresh.map((text) => todoComment(text) + eolOf(source) + indent).join(''),
    count: fresh.length,
  };
}

/**
 * Inserts the missing TODOs as comment lines above the line that contains `pos` (inserted at the
 * line's first non-blank character); returns how many were added.
 */
export function todoEdit(source: string, pos: number, texts: string[], edits: Edit[]): number {
  const lineStart = source.lastIndexOf('\n', pos - 1) + 1;
  const at = lineStart + /^[ \t]*/.exec(source.slice(lineStart))![0].length;
  const { block, count } = todoBlock(source, at, texts);
  if (count) edits.push({ pos: at, length: 0, text: block });
  return count;
}

/** The part of `UpdateRecorder` the edits need. */
export interface EditSink {
  remove(index: number, length: number): unknown;
  insertLeft(index: number, content: string): unknown;
}

/**
 * Applies the edits to a recorder. Edits that touch each other (an insert at the start of a
 * removed range, two adjacent removals) are merged first: the recorder drops text that is
 * inserted at the border of a range removed by another edit.
 */
export function applyEdits(sink: EditSink, edits: Edit[]): void {
  const sorted = edits
    .map((edit, i) => ({ edit, i }))
    .sort((a, b) => a.edit.pos - b.edit.pos || a.edit.length - b.edit.length || a.i - b.i)
    .map(({ edit }) => ({ ...edit }));
  const merged: Edit[] = [];
  for (const edit of sorted) {
    const last = merged[merged.length - 1];
    if (last && last.pos + last.length >= edit.pos) {
      const overlap = last.pos + last.length - edit.pos;
      last.length += Math.max(0, edit.length - overlap);
      last.text += edit.text;
    } else {
      merged.push(edit);
    }
  }
  for (const edit of merged) {
    if (edit.length) sink.remove(edit.pos, edit.length);
    if (edit.text) sink.insertLeft(edit.pos, edit.text);
  }
}
