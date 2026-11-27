import type { PropertyMapping } from './types';

const input = ['pInputText', 'pTextarea', 'pInputTextarea'];

/**
 * Input renames (binding forms `x`, `[x]`, `[(x)]` are matched by the rewriter). Same-named inputs
 * need no row. `replaceWith: null` plus `todo` marks inputs that need a manual change.
 */
export const inputs: PropertyMapping[] = [
  { replace: 'pSize', replaceWith: 'fxSize', limitedTo: { attributes: input } },
  {
    replace: 'showDelay',
    replaceWith: 'tooltipShowDelay',
    limitedTo: { attributes: ['pTooltip'] },
  },
  {
    replace: 'badgeSize',
    replaceWith: 'size',
    limitedTo: { elements: ['p-overlaybadge', 'p-overlayBadge'] },
  },
  { replace: 'ariaLabel', replaceWith: 'alt', limitedTo: { elements: ['p-avatar'] } },
  {
    replace: 'style',
    replaceWith: null,
    limitedTo: { elements: ['p-dialog', 'p-drawer'] },
    todo: 'dialog-style',
  },
  {
    replace: 'fullScreen',
    replaceWith: null,
    limitedTo: { elements: ['p-drawer'] },
    todo: 'drawer-style',
  },
  {
    replace: 'homeAriaLabel',
    replaceWith: null,
    limitedTo: { elements: ['p-breadcrumb'] },
    todo: 'breadcrumb-home',
  },
  {
    replace: 'listStyle',
    replaceWith: null,
    limitedTo: { elements: ['p-listbox'] },
    todo: 'listbox-style',
  },
  {
    replace: 'target',
    replaceWith: null,
    limitedTo: { elements: ['p-blockui', 'p-blockUI'] },
    todo: 'blockui',
  },
  {
    replace: 'valueStyleClass',
    replaceWith: null,
    limitedTo: { elements: ['p-progressbar', 'p-progressBar'] },
    todo: 'progressbar-style',
  },
  { replace: 'lazy', replaceWith: null, limitedTo: { elements: ['p-tabs'] }, todo: 'tabs-lazy' },
  {
    replace: 'selectionKeys',
    replaceWith: null,
    limitedTo: { elements: ['p-treetable', 'p-treeTable'] },
    todo: 'selection-keys',
  },
  {
    replace: 'inline',
    replaceWith: null,
    limitedTo: { elements: ['p-datepicker', 'p-datePicker'] },
    todo: 'datepicker-inline',
  },
  {
    replace: 'iconPosition',
    replaceWith: null,
    limitedTo: { elements: ['p-iconfield', 'p-iconField'] },
    todo: 'iconfield-position',
  },
];
