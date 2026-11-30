import { FxTreeNode } from '@flxg/ui';
import { FxCheckState } from '@flxg/ui/private';

/** A visible row of the tree table, as passed to the `fxTreeTableRow` template and `fx-tree-table-toggler`. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export interface FxTreeTableRow<T = any> {
  node: FxTreeNode<T>;
  key: string;
  /** Name for screen readers (`node.label`, else the first column's value); may be empty. */
  name: string;
  /** 1-based nesting level. */
  level: number;
  posInSet: number;
  setSize: number;
  expandable: boolean;
  expanded: boolean;
  /** Selected (single mode) or fully checked (checkbox mode). */
  selected: boolean;
  /** `selectionMode="checkbox"`: the toggler shows a checkbox. */
  checkbox: boolean;
  checkState: FxCheckState;
  /** `false` for `selectable: false` nodes: no selection of their own. */
  selectable: boolean;
  /** Expands or collapses the row (emits `nodeExpand` / `nodeCollapse`). */
  toggle(): void;
  /** Selects (single) or checks (checkbox) the row. */
  select(): void;
}

/** Event of `nodeExpand` / `nodeCollapse`. */
export interface FxTreeTableNodeEvent {
  node: FxTreeNode;
}
