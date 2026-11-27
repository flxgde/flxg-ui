import type { PropertyMapping } from './types';

/** `(onChange)` of the select family: PrimeNG emits an event object, our `[(value)]` model emits the value. */
const valueChange = (elements: string[], todoWithEvent: string, replace = 'onChange') => ({
  replace,
  replaceWith: 'valueChange',
  limitedTo: { elements },
  todoWithEvent,
});

/** Output renames; `(onX)` handlers keep their bodies, only the event name changes. */
export const outputs: PropertyMapping[] = [
  { replace: 'onActivate', replaceWith: 'activated', limitedTo: { elements: ['p-inplace'] } },
  { replace: 'onDeactivate', replaceWith: 'deactivated', limitedTo: { elements: ['p-inplace'] } },
  { replace: 'onShow', replaceWith: 'shown', limitedTo: { elements: ['p-dialog'] } },
  { replace: 'onHide', replaceWith: 'hidden', limitedTo: { elements: ['p-dialog'] } },
  { replace: 'onClose', replaceWith: 'closed', limitedTo: { elements: ['p-message'] } },
  { replace: 'onRemove', replaceWith: 'removed', limitedTo: { elements: ['p-chip'] } },
  { replace: 'onSlideEnd', replaceWith: 'slideEnded', limitedTo: { elements: ['p-slider'] } },
  {
    replace: 'onChange',
    replaceWith: 'valueChange',
    limitedTo: { elements: ['p-slider'] },
    todoWithEvent: 'change-event-slider',
  },
  valueChange(['p-select'], 'change-event-value'),
  valueChange(['p-multiselect', 'p-multiSelect', 'p-multi-select'], 'change-event-value'),
  valueChange(['p-selectbutton', 'p-selectButton', 'p-select-button'], 'change-event-value'),
  valueChange(['p-listbox', 'p-listBox'], 'change-event-value'),
  valueChange(['p-checkbox'], 'change-event-checked'),
  valueChange(['p-toggleswitch', 'p-toggleSwitch'], 'change-event-checked'),
  valueChange(['p-datepicker', 'p-datePicker'], 'select-event-date', 'onSelect'),
  { replace: 'onLazyLoad', replaceWith: 'lazyLoad', limitedTo: { elements: ['p-table'] } },
  {
    replace: 'onColReorder',
    replaceWith: 'columnReorder',
    limitedTo: { elements: ['p-table'] },
    todoWithEvent: 'column-reorder-event',
  },
  ...(['Init', 'Complete', 'Cancel'] as const).map((name) => ({
    replace: `onEdit${name}`,
    replaceWith: `edit${name}`,
    limitedTo: { elements: ['p-table'] },
    todoWithEvent: 'edit-event',
  })),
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
