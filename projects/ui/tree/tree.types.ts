import { FxTreeNode } from '@flxg/ui';

export type { FxTreeSelection, FxTreeSelectionMode } from '@flxg/ui';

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
