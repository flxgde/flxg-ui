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

/** Check state of a tree node: `partial` when only some descendants are checked. */
export type FxCheckState = 'checked' | 'partial' | 'unchecked';

/** `single`: one node, `multiple`: several nodes, `checkbox`: checkboxes with parent / child propagation. */
export type FxTreeSelectionMode = 'single' | 'multiple' | 'checkbox';

/** Value of `selection`: a node (single) or an array of nodes (multiple / checkbox). */
export type FxTreeSelection = FxTreeNode | FxTreeNode[] | null | undefined;
