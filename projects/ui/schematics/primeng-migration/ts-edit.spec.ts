import { describe, expect, it } from 'vitest';
import { todoComment, todoEdit, type Edit } from './ts/edit';

describe('primeng-migration: TODO dedupe within one run', () => {
  it('does not mistake a TODO that is a prefix of a queued one for a duplicate', () => {
    const source = 'class A {}\n';
    const edits: Edit[] = [];
    const longer = 'Replace `X` by `Y` and check the rest.';
    const shorter = 'Replace `X` by `Y`';
    expect(todoEdit(source, 0, [longer], edits)).toBe(1);
    expect(todoEdit(source, 0, [shorter], edits)).toBe(1);
    expect(todoEdit(source, 0, [shorter], edits)).toBe(0);
    expect(edits.map((e) => e.text).join('')).toContain(todoComment(shorter) + '\n');
  });
});
