import {
  ChangeDetectionStrategy,
  Component,
  afterNextRender,
  booleanAttribute,
  contentChildren,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { FxTreeNode, injectFxConfig } from '@flxg/ui';
import {
  FxTreeNodeEvent,
  FxTreeNodeTemplate,
  sameNode,
  selectionList,
  toggleSelection,
  treeTemplateFor,
} from '@flxg/ui/tree';
import { FxOrgChartNode } from './organization-chart-node';
import { FxOrgChartContext } from './organization-chart.context';

/**
 * Organization chart: a top-down tree of cards with connector lines (PrimeNG `p-organization-chart`).
 * `value` is an array like PrimeNG's, usually with one root. The card is the label of the node or the
 * `fxTreeNode` template (by `node.type`). Expansion is the model `expandedKeys`
 * (`{ [nodeKey]: boolean }`, default open unless `node.expanded === false`) and only applies with
 * `collapsible`. Wide charts scroll horizontally inside the host.
 *
 * ```html
 * <fx-organization-chart [value]="team" collapsible selectionMode="single" [(selection)]="picked">
 *   <ng-template fxTreeNode let-node>{{ node.label }}</ng-template>
 * </fx-organization-chart>
 * ```
 *
 * CSS variables: `--fx-org-chart-line` (connector color, default `--fx-border`), `--fx-org-chart-radius`.
 */
@Component({
  selector: 'fx-organization-chart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxOrgChartNode],
  host: { class: 'block overflow-x-auto' },
  template: `
    <ul
      role="tree"
      class="mx-auto flex w-max justify-center pb-3"
      [attr.aria-label]="ariaLabel()"
      [attr.aria-labelledby]="ariaLabelledby()"
    >
      @for (root of value(); track $index) {
        <li
          fxOrgChartNode
          [node]="root"
          [ctx]="context"
          [path]="'' + $index"
          [posInSet]="$index + 1"
          [setSize]="value()?.length ?? 1"
        ></li>
      }
    </ul>
  `,
})
export class FxOrganizationChart {
  private readonly config = injectFxConfig();

  /** Root nodes, usually one. */
  readonly value = input<FxTreeNode[] | null | undefined>([]);
  /** Without a mode nodes cannot be selected; only `single` exists. */
  readonly selectionMode = input<'single'>();
  /** The selected node, compared by identity or `key`. */
  readonly selection = model<FxTreeNode | null | undefined>();
  /** Shows a collapse button on nodes with children. */
  readonly collapsible = input(false, { transform: booleanAttribute });
  /** Expansion state by node key (`node.key`, else the index path such as `#0-2`). */
  readonly expandedKeys = model<Record<string, boolean>>({});
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });
  readonly ariaLabelledby = input<string>(undefined, { alias: 'aria-labelledby' });

  readonly nodeSelect = output<FxTreeNodeEvent>();
  readonly nodeUnselect = output<FxTreeNodeEvent>();
  readonly nodeExpand = output<FxTreeNodeEvent>();
  readonly nodeCollapse = output<FxTreeNodeEvent>();

  protected readonly templates = contentChildren(FxTreeNodeTemplate);
  private readonly ready = signal(false);

  protected readonly context: FxOrgChartContext = {
    selectable: (node) => !!this.selectionMode() && node.selectable !== false,
    collapsible: () => this.collapsible(),
    animate: () => this.ready(),
    isExpanded: (node, key) => this.expandedKeys()[key] ?? node.expanded !== false,
    isSelected: (node) => selectionList(this.selection() ?? null).some((s) => sameNode(s, node)),
    toggle: (node, key) => this.toggle(node, key),
    choose: (node) => this.choose(node),
    templateFor: (node) => treeTemplateFor(this.templates(), node),
    toggleLabel: () => this.config.labels.toggle,
  };

  constructor() {
    afterNextRender(() => this.ready.set(true));
  }

  private toggle(node: FxTreeNode, key: string): void {
    const expanded = !this.context.isExpanded(node, key);
    this.expandedKeys.update((keys) => ({ ...keys, [key]: expanded }));
    (expanded ? this.nodeExpand : this.nodeCollapse).emit({ node });
  }

  private choose(node: FxTreeNode): void {
    const was = this.context.isSelected(node);
    const next = toggleSelection('single', this.value() ?? [], node, this.selection(), was);
    this.selection.set(next as FxTreeNode | null);
    (was ? this.nodeUnselect : this.nodeSelect).emit({ node });
  }
}
