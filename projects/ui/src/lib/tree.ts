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
