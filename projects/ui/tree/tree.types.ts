import { FxTreeNode } from '@flxg/ui';

/** `single`: one node, `multiple`: several nodes, `checkbox`: checkboxes with parent / child propagation. */
export type FxTreeSelectionMode = 'single' | 'multiple' | 'checkbox';

/** Value of `selection`: a node (single) or an array of nodes (multiple / checkbox). */
export type FxTreeSelection = FxTreeNode | FxTreeNode[] | null | undefined;

/** Payload of the expand / collapse / select / unselect outputs. */
export interface FxTreeNodeEvent {
  node: FxTreeNode;
}

/** Context of `<ng-template fxTreeNode>`. */
export interface FxTreeNodeContext {
  /** The node. */
  $implicit: FxTreeNode;
  level: number;
  expanded: boolean;
  selected: boolean;
}
