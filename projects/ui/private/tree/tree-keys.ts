import { FxFlatNode } from '@flxg/ui';

/** What a key press asks the tree to do (all values are node keys). */
export interface FxTreeKeyAction {
  focus?: string;
  expand?: string[];
  collapse?: string;
  select?: string;
}

/**
 * Keyboard behavior of the WAI-ARIA tree view pattern on the flat list of visible rows: Up / Down,
 * Home / End, Right / Left (expand, first child, collapse, parent; swapped in RTL), Enter / Space
 * (select) and `*` (expand all siblings). Returns `null` for keys that are not handled.
 * Building block for flxg tree components.
 */
export function treeKeyAction(
  key: string,
  rows: readonly FxFlatNode[],
  activeKey: string | null,
  rtl = false,
): FxTreeKeyAction | null {
  if (!rows.length) return null;
  const found = rows.findIndex((r) => r.key === activeKey);
  const index = found < 0 ? 0 : found;
  const row = rows[index];
  const open = rtl ? 'ArrowLeft' : 'ArrowRight';
  const close = rtl ? 'ArrowRight' : 'ArrowLeft';

  if (key === 'ArrowDown') return { focus: rows[Math.min(index + 1, rows.length - 1)].key };
  if (key === 'ArrowUp') return { focus: rows[Math.max(index - 1, 0)].key };
  if (key === 'Home') return { focus: rows[0].key };
  if (key === 'End') return { focus: rows[rows.length - 1].key };
  if (key === 'Enter' || key === ' ') return { select: row.key };
  if (key === open) {
    if (row.expandable && !row.expanded) return { expand: [row.key] };
    const next = rows[index + 1];
    return row.expanded && next?.parentKey === row.key ? { focus: next.key } : {};
  }
  if (key === close) {
    if (row.expanded) return { collapse: row.key };
    return row.parentKey ? { focus: row.parentKey } : {};
  }
  if (key === '*') {
    const siblings = rows.filter((r) => r.parentKey === row.parentKey && r.expandable);
    return { expand: siblings.filter((r) => !r.expanded).map((r) => r.key) };
  }
  return null;
}

/** Key of the next row whose label starts with `text` (type-ahead), searching from the active row on. */
function typeaheadTarget(
  rows: readonly FxFlatNode[],
  activeKey: string | null,
  text: string,
): string | null {
  const needle = text.toLocaleLowerCase();
  const start = Math.max(
    0,
    rows.findIndex((r) => r.key === activeKey),
  );
  // A single character cycles through the matches, a longer prefix may stay on the active row.
  const offset = text.length === 1 ? 1 : 0;
  for (let i = 0; i < rows.length; i++) {
    const row = rows[(start + offset + i) % rows.length];
    if ((row.node.label ?? '').toLocaleLowerCase().startsWith(needle)) return row.key;
  }
  return null;
}

/** Type-ahead with a growing prefix that resets after a pause; returns the key to focus or `null`. */
export function createTypeahead(
  resetMs = 500,
): (char: string, rows: readonly FxFlatNode[], activeKey: string | null) => string | null {
  let typed = '';
  let at = 0;
  return (char, rows, activeKey) => {
    const now = Date.now();
    typed = (now - at > resetMs ? '' : typed) + char;
    at = now;
    return typeaheadTarget(rows, activeKey, typed);
  };
}

/** What a tree does with a key action; the tree component provides these. */
export interface FxTreeKeyHost {
  expand(rows: FxFlatNode[], open: boolean): void;
  choose(row: FxFlatNode): void;
  focus(key: string): void;
}

/**
 * Keydown handler of a tree: runs `treeKeyAction` (or the type-ahead for printable characters) on the visible rows
 * and calls the host. Call it as `handler(event, rows, tabKey, rtl)`.
 */
export function createTreeKeyHandler(
  host: FxTreeKeyHost,
): (event: KeyboardEvent, rows: FxFlatNode[], activeKey: string | null, rtl: boolean) => void {
  const typeahead = createTypeahead();
  return (event, rows, activeKey, rtl) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.target instanceof HTMLInputElement)
      return;
    const action = treeKeyAction(event.key, rows, activeKey, rtl);
    if (!action) {
      const target = event.key.length === 1 ? typeahead(event.key, rows, activeKey) : null;
      if (target) host.focus(target);
      return;
    }
    event.preventDefault();
    const byKey = (keys: string[]) => rows.filter((r) => keys.includes(r.key));
    if (action.expand?.length) host.expand(byKey(action.expand), true);
    if (action.collapse) host.expand(byKey([action.collapse]), false);
    if (action.select) host.choose(byKey([action.select])[0]);
    if (action.focus) host.focus(action.focus);
  };
}
