import type { TemplateMapping } from './types';

/** Row helper: every `name` → directive on the same hosts. Matches `pTemplate="name"` and `#name`. */
function templates(
  hosts: string[],
  kind: TemplateMapping['kind'],
  pairs: Record<string, string>,
): TemplateMapping[] {
  return Object.entries(pairs).map(([replace, replaceWith]) => ({
    hosts,
    replace,
    replaceWith,
    kind,
  }));
}

const table = ['p-table'];
const options = [
  'p-listbox',
  'p-select',
  'p-multiselect',
  'p-multiSelect',
  'p-selectbutton',
  'p-selectButton',
];
const nodes = [
  'p-tree',
  'p-treeSelect',
  'p-treeselect',
  'p-organization-chart',
  'p-organizationChart',
];

/** Source: docs/MIGRATION.md. Templates not listed here stay and are reported by the rewriter. */
export const templateMappings: TemplateMapping[] = [
  ...templates(['p-card'], 'container', { header: 'fxCardHeader', footer: 'fxCardFooter' }),
  ...templates(['p-panel'], 'container', { header: 'fxPanelHeader', icons: 'fxPanelActions' }),
  ...templates(['p-dialog'], 'container', { footer: 'fxDialogFooter' }),
  ...templates(['p-drawer'], 'container', { footer: 'fxDrawerFooter' }),
  ...templates(['p-blockui', 'p-blockUI'], 'container', { content: 'fxBlockUiContent' }),
  ...templates(['p-inplace'], 'directive', {
    display: 'fxInplaceDisplay',
    content: 'fxInplaceContent',
  }),
  ...templates(['p-stepper', 'p-step-panel'], 'directive', { content: 'fxStepContent' }),
  ...templates(['p-timeline'], 'directive', {
    content: 'fxTimelineContent',
    opposite: 'fxTimelineOpposite',
    marker: 'fxTimelineMarker',
  }),
  ...templates(table, 'directive', {
    header: 'fxTableHeader',
    body: 'fxTableRow',
    caption: 'fxTableCaption',
    emptymessage: 'fxTableEmpty',
    colgroup: 'fxTableColgroup',
  }),
  ...templates(['p-cellEditor', 'p-celleditor', 'p-cell-editor'], 'directive', {
    input: 'fxCellInput',
    output: 'fxCellOutput',
  }),
  ...templates(['p-treetable', 'p-treeTable'], 'directive', {
    header: 'fxTreeTableHeader',
    body: 'fxTreeTableRow',
  }),
  ...templates(nodes, 'directive', { node: 'fxTreeNode' }),
  ...templates(options, 'directive', { item: 'fxOption' }),
  ...templates(options.slice(0, 4), 'directive', { group: 'fxOptionGroup' }),
  ...templates(['p-select'], 'directive', { selectedItem: 'fxSelected' }),
];

/** PrimeNG template names without an equivalent: `pTemplate="x"` and a plain `#x` get a TODO on a host. */
export const unmappedTemplates = ['summary', 'paginatorleft', 'paginatorright'];
