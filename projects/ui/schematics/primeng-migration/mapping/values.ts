import type { LimitedTo, ValueMapping } from './types';

const sized: LimitedTo = {
  elements: [
    'p-message',
    'p-select',
    'p-multiselect',
    'p-multiSelect',
    'p-selectbutton',
    'p-selectButton',
    'p-treeselect',
    'p-treeSelect',
  ],
};
const severe: LimitedTo = { elements: ['p-message', 'p-tag', 'p-overlaybadge', 'p-overlayBadge'] };

/** Static attribute values (`size="small"`); bound values (`[size]="x"`) are never touched. */
export const values: ValueMapping[] = [
  { attribute: 'severity', replace: 'error', replaceWith: 'danger', limitedTo: severe },
  { attribute: 'severity', replace: 'warning', replaceWith: 'warn', limitedTo: severe },
  {
    attribute: 'severity',
    replace: 'help',
    replaceWith: null,
    limitedTo: severe,
    todo: 'severity-unsupported',
  },
  {
    attribute: 'severity',
    replace: 'contrast',
    replaceWith: null,
    limitedTo: severe,
    todo: 'severity-unsupported',
  },
  { attribute: 'size', replace: 'small', replaceWith: 'sm', limitedTo: sized },
  { attribute: 'size', replace: 'large', replaceWith: 'lg', limitedTo: sized },
  {
    attribute: 'size',
    replace: 'normal',
    replaceWith: 'md',
    limitedTo: { elements: ['p-avatar'] },
  },
  { attribute: 'size', replace: 'large', replaceWith: 'lg', limitedTo: { elements: ['p-avatar'] } },
  {
    attribute: 'size',
    replace: 'xlarge',
    replaceWith: 'xl',
    limitedTo: { elements: ['p-avatar'] },
  },
  {
    attribute: 'animation',
    replace: 'wave',
    replaceWith: 'pulse',
    limitedTo: { elements: ['p-skeleton'] },
  },
  {
    attribute: 'align',
    replace: 'left',
    replaceWith: 'start',
    limitedTo: { elements: ['p-divider'] },
  },
  {
    attribute: 'align',
    replace: 'top',
    replaceWith: 'start',
    limitedTo: { elements: ['p-divider'] },
  },
  {
    attribute: 'align',
    replace: 'right',
    replaceWith: 'end',
    limitedTo: { elements: ['p-divider'] },
  },
  {
    attribute: 'align',
    replace: 'bottom',
    replaceWith: 'end',
    limitedTo: { elements: ['p-divider'] },
  },
];
