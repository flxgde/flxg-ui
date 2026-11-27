import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { FxTreeNode, childPath, injectId, isExpandable, nodeKey } from '@flxg/ui';
import { FxTreeNodeContext } from '@flxg/ui/tree';
import { FxOrgChartContext } from './organization-chart.context';
import {
  ORG_CHART_CARD,
  ORG_CHART_CARD_SELECTABLE,
  ORG_CHART_CARD_SELECTED,
  ORG_CHART_CHILD,
  ORG_CHART_CHILDREN,
  ORG_CHART_ROOT,
  ORG_CHART_TOGGLE,
} from './organization-chart.styles';

/**
 * One node of the chart and, recursively, its children. State lives in `fx-organization-chart`.
 * Building block of the chart, not part of the documented API.
 */
@Component({
  // The host is the list item of the tree; an attribute selector keeps the native element.
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'li[fxOrgChartNode]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet],
  host: {
    role: 'treeitem',
    '[class]': 'level() === 1 ? root : child',
    '[attr.aria-labelledby]': 'cardId',
    '[attr.aria-level]': 'level()',
    '[attr.aria-posinset]': 'posInSet()',
    '[attr.aria-setsize]': 'setSize()',
    '[attr.aria-expanded]': 'expandable() ? open() : null',
    '[attr.aria-selected]': 'selectable() ? selected() : null',
    '[attr.tabindex]': 'selectable() ? 0 : null',
    '(keydown)': 'keydown($event)',
  },
  templateUrl: './organization-chart-node.html',
})
export class FxOrgChartNode {
  readonly node = input.required<FxTreeNode>();
  readonly ctx = input.required<FxOrgChartContext>();
  /** Index path of the node (`0-1`), the key when `node.key` is missing. */
  readonly path = input.required<string>();
  readonly level = input(1);
  readonly posInSet = input(1);
  readonly setSize = input(1);

  protected readonly cardId = injectId('org-chart-card');
  protected readonly root = ORG_CHART_ROOT;
  protected readonly child = ORG_CHART_CHILD;
  protected readonly toggleClasses = ORG_CHART_TOGGLE;

  private readonly key = computed(() => nodeKey(this.node(), this.path()));
  protected readonly expandable = computed(() => isExpandable(this.node()));
  protected readonly selectable = computed(() => this.ctx().selectable(this.node()));
  protected readonly selected = computed(() => this.ctx().isSelected(this.node()));
  protected readonly toggleable = computed(() => this.expandable() && this.ctx().collapsible());
  /** Without `collapsible` the whole chart is open. */
  protected readonly open = computed(
    () =>
      !!this.node().children?.length &&
      (!this.ctx().collapsible() || this.ctx().isExpanded(this.node(), this.key())),
  );
  protected readonly template = computed(() => this.ctx().templateFor(this.node()));
  protected readonly context = computed<FxTreeNodeContext>(() => ({
    $implicit: this.node(),
    level: this.level(),
    expanded: this.open(),
    selected: this.selected(),
  }));
  protected readonly cardClasses = computed(
    () =>
      ORG_CHART_CARD +
      (this.selectable() ? ORG_CHART_CARD_SELECTABLE : '') +
      (this.selected() ? ORG_CHART_CARD_SELECTED : ''),
  );
  protected readonly childrenClasses = computed(
    () =>
      ORG_CHART_CHILDREN +
      (this.ctx().animate()
        ? ' transition-opacity duration-fx ease-fx-out starting:opacity-0'
        : ''),
  );

  protected childPath(index: number): string {
    return childPath(this.path(), index);
  }

  protected choose(): void {
    if (this.selectable()) this.ctx().choose(this.node());
  }

  protected toggle(): void {
    this.ctx().toggle(this.node(), this.key());
  }

  protected keydown(event: KeyboardEvent): void {
    if (event.target !== event.currentTarget || (event.key !== 'Enter' && event.key !== ' '))
      return;
    event.preventDefault();
    this.choose();
  }
}
