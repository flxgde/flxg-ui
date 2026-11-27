declare const ngDevMode: boolean | undefined;

/** Node of a tree. Field names match PrimeNG's `TreeNode`, so app data needs no mapping. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export interface FxTreeNode<T = any> {
  key?: string;
  label?: string;
  data?: T;
  /** CSS class string for an icon font (for example `pi pi-folder`). */
  icon?: string;
  children?: FxTreeNode<T>[];
  /** `false` marks a lazy node: expandable although it has no children yet. */
  leaf?: boolean;
  /** Initial expansion only; the current state lives in `expandedKeys`. */
  expanded?: boolean;
  selectable?: boolean;
  type?: string;
  loading?: boolean;
}

/** One visible row of a flattened tree. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export interface FxFlatNode<T = any> {
  node: FxTreeNode<T>;
  key: string;
  /** 1-based nesting level (`aria-level`). */
  level: number;
  parentKey: string | null;
  posInSet: number;
  setSize: number;
  expandable: boolean;
  expanded: boolean;
}

/** `node.key`, or the index path with a `#` prefix ("#0-2-1") so it cannot collide with app keys. */
export function nodeKey(node: FxTreeNode, path: string): string {
  return node.key ?? `#${path}`;
}

/** Path of the `index`-th child of the node at `parentPath` ('' for the root list). */
export function childPath(parentPath: string, index: number): string {
  return parentPath ? `${parentPath}-${index}` : `${index}`;
}

export function isExpandable(node: FxTreeNode): boolean {
  return !!node.children?.length || node.leaf === false;
}

function matches(node: FxTreeNode, needle: string, locale?: string): boolean {
  return (node.label ?? '').toLocaleLowerCase(locale).includes(needle);
}

/** A node or one of its descendants matches. */
function reaches(node: FxTreeNode, needle: string, locale?: string): boolean {
  return matches(node, needle, locale) || !!node.children?.some((c) => reaches(c, needle, locale));
}

export interface FxFlattenOptions {
  /** Lenient filter text (label contains, case-insensitive). */
  filter?: string;
  locale?: string;
}

const warnedKeys = new Set<string>();

function warnDuplicateKey(key: string, seen: Set<string>): void {
  if (typeof ngDevMode !== 'undefined' && ngDevMode) {
    if (seen.has(key) && !warnedKeys.has(key)) {
      warnedKeys.add(key);
      console.warn(`[fx-tree] Duplicate node key "${key}"; keys must be unique.`);
    }
    seen.add(key);
  }
}

/**
 * Visible nodes in display order. An own entry in `expandedKeys` (true or false) wins over
 * `node.expanded`. With `options.filter` (lenient mode) matches are shown with their ancestors and
 * below a match. Ancestors of matches and matches with children are expanded automatically unless
 * `expandedKeys[key]` is explicitly `false` (the component decides how long that override lives).
 */
export function flattenTree<T>(
  nodes: readonly FxTreeNode<T>[] | null | undefined,
  expandedKeys: Readonly<Record<string, boolean>>,
  options: FxFlattenOptions = {},
): FxFlatNode<T>[] {
  const { locale } = options;
  const needle = options.filter?.trim().toLocaleLowerCase(locale) ?? '';
  const out: FxFlatNode<T>[] = [];
  const seen = new Set<string>();

  const visit = (
    list: readonly FxTreeNode<T>[],
    parentPath: string,
    parentKey: string | null,
    level: number,
    underMatch: boolean,
  ): void => {
    const entries = list
      .map((node, index) => ({ node, path: childPath(parentPath, index) }))
      .filter(({ node }) => !needle || underMatch || reaches(node, needle, locale));
    entries.forEach(({ node, path }, i) => {
      const key = nodeKey(node, path);
      warnDuplicateKey(key, seen);
      const expandable = isExpandable(node);
      const hit = !!needle && matches(node, needle, locale);
      const auto =
        !!needle &&
        (hit || !!node.children?.some((c) => reaches(c, needle, locale))) &&
        !!node.children?.length;
      const own = Object.hasOwn(expandedKeys, key) ? expandedKeys[key] : undefined;
      const expanded = expandable && (own ?? (auto || (node.expanded ?? false)));
      const flat = { node, key, level, parentKey, posInSet: i + 1, setSize: entries.length };
      out.push({ ...flat, expandable, expanded });
      if (expanded && node.children?.length) {
        visit(node.children, path, key, level + 1, underMatch || hit);
      }
    });
  };

  visit(nodes ?? [], '', null, 1, false);
  return out;
}
