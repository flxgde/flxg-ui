import type { PropertyMapping } from './types';

/** Output renames; `(onX)` handlers keep their bodies, only the event name changes. */
export const outputs: PropertyMapping[] = [
  { replace: 'onActivate', replaceWith: 'activated', limitedTo: { elements: ['p-inplace'] } },
  { replace: 'onDeactivate', replaceWith: 'deactivated', limitedTo: { elements: ['p-inplace'] } },
  { replace: 'onShow', replaceWith: 'shown', limitedTo: { elements: ['p-dialog'] } },
  { replace: 'onHide', replaceWith: 'hidden', limitedTo: { elements: ['p-dialog'] } },
  { replace: 'onClose', replaceWith: 'closed', limitedTo: { elements: ['p-message'] } },
  { replace: 'onRemove', replaceWith: 'removed', limitedTo: { elements: ['p-chip'] } },
  { replace: 'onSlideEnd', replaceWith: 'slideEnded', limitedTo: { elements: ['p-slider'] } },
  { replace: 'onChange', replaceWith: 'valueChange', limitedTo: { elements: ['p-slider'] } },
  { replace: 'onLazyLoad', replaceWith: 'lazyLoad', limitedTo: { elements: ['p-table'] } },
  ...[
    'p-tree',
    'p-treeSelect',
    'p-treeselect',
    'p-organization-chart',
    'p-organizationChart',
  ].flatMap((el) => [
    { replace: 'onNodeExpand', replaceWith: 'nodeExpand', limitedTo: { elements: [el] } },
    { replace: 'onNodeCollapse', replaceWith: 'nodeCollapse', limitedTo: { elements: [el] } },
    { replace: 'onNodeSelect', replaceWith: 'nodeSelect', limitedTo: { elements: [el] } },
    { replace: 'onNodeUnselect', replaceWith: 'nodeUnselect', limitedTo: { elements: [el] } },
  ]),
];
