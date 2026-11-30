import { TemplateRef } from '@angular/core';
import { FxTreeNode } from '@flxgde/ui';
import { FxTreeNodeContext } from '@flxgde/ui/tree';

/** What `fx-organization-chart` hands to its recursive nodes. Internal building block, not for direct use, may change in any release. */
export interface FxOrgChartContext {
  readonly selectable: (node: FxTreeNode) => boolean;
  readonly collapsible: () => boolean;
  /** `true` once the first render is done, so fade-ins do not run on first paint. */
  readonly animate: () => boolean;
  readonly isExpanded: (node: FxTreeNode, key: string) => boolean;
  readonly isSelected: (node: FxTreeNode) => boolean;
  readonly toggle: (node: FxTreeNode, key: string) => void;
  readonly choose: (node: FxTreeNode) => void;
  readonly templateFor: (node: FxTreeNode) => TemplateRef<FxTreeNodeContext> | undefined;
  readonly toggleLabel: () => string;
}
