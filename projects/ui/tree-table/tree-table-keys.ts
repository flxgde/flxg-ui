import { FxFlatNode } from '@flxg/ui';

/** What a key press asks the tree table to do. */
export type FxTreeTableKeyAction =
  { focus: string } | { expand: string } | { collapse: string } | null;

/**
 * Row-focus keyboard model (APG treegrid allows it): Up / Down / Home / End move between rows, "inline end"
 * (Right, Left in RTL) expands a collapsed row or moves to the first child, "inline start" collapses an expanded
 * row or moves to the parent.
 */
export function treeTableKeyAction(
  rows: readonly FxFlatNode[],
  key: string,
  pressed: string,
  rtl: boolean,
): FxTreeTableKeyAction {
  const index = rows.findIndex((r) => r.key === key);
  const row = rows[index];
  if (!row) return null;
  const end = rtl ? 'ArrowLeft' : 'ArrowRight';
  const start = rtl ? 'ArrowRight' : 'ArrowLeft';
  switch (pressed) {
    case 'ArrowDown':
      return rows[index + 1] ? { focus: rows[index + 1].key } : null;
    case 'ArrowUp':
      return rows[index - 1] ? { focus: rows[index - 1].key } : null;
    case 'Home':
      return { focus: rows[0].key };
    case 'End':
      return { focus: rows[rows.length - 1].key };
    case end:
      if (!row.expandable) return null;
      if (!row.expanded) return { expand: key };
      return rows[index + 1]?.parentKey === key ? { focus: rows[index + 1].key } : null;
    case start:
      if (row.expanded) return { collapse: key };
      return row.parentKey ? { focus: row.parentKey } : null;
    default:
      return null;
  }
}
