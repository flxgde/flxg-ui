import { elements } from './elements';
import { cellEditingInputs } from './cell-editing';
import { reorderInputs } from './reorder';
import type { PropertyMapping } from './types';

/** All PrimeNG spellings of the elements that map to one of the given `fx-` selectors. */
const spellings = (...fx: string[]): string[] =>
  elements.filter((e) => e.replaceWith && fx.includes(e.replaceWith)).map((e) => e.replace);

const input = ['pInputText', 'pTextarea', 'pInputTextarea'];

/**
 * Input renames (binding forms `x`, `[x]`, `[(x)]` are matched by the rewriter). Same-named inputs
 * need no row. `replaceWith: null` plus `todo` marks inputs that need a manual change.
 */
export const inputs: PropertyMapping[] = [
  ...cellEditingInputs,
  ...reorderInputs,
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
  // Our `ariaLabel` inputs are aliased: the template name is `aria-label` (rewriter: Step 4).
  {
    replace: 'ariaLabel',
    replaceWith: 'aria-label',
    limitedTo: {
      elements: spellings(
        'fx-checkbox',
        'fx-toggle',
        'fx-popover',
        'fx-drawer',
        'fx-select-button',
        'fx-listbox',
        'fx-tree',
        'fx-tree-table',
        'fx-tree-select',
        'fx-organization-chart',
        'fx-slider',
        'fx-timeline',
      ),
    },
  },
  { replace: 'value', replaceWith: 'row', limitedTo: { elements: ['p-tableCheckbox'] } },
  {
    replace: 'rowNode',
    replaceWith: 'row',
    limitedTo: { elements: ['p-treetable-toggler', 'p-treeTableToggler'] },
  },
  {
    replace: 'scrollable',
    replaceWith: null,
    limitedTo: { elements: ['p-table'] },
    todo: 'table-scrollable',
  },
  {
    replace: 'model',
    replaceWith: 'items',
    limitedTo: {
      elements: [
        'p-menu',
        'p-tieredMenu',
        'p-tieredmenu',
        'p-tiered-menu',
        'p-contextMenu',
        'p-contextmenu',
        'p-context-menu',
      ],
    },
  },
  // Generic: PrimeNG class names do not carry over, but the attribute does.
  {
    replace: 'styleClass',
    replaceWith: 'class',
    limitedTo: { elements: elements.map((e) => e.replace) },
  },
  {
    replace: 'style',
    replaceWith: null,
    limitedTo: { elements: ['p-dialog'] },
    todo: 'dialog-style',
  },
  {
    replace: 'style',
    replaceWith: null,
    limitedTo: { elements: ['p-drawer'] },
    todo: 'drawer-style',
  },
  {
    replace: 'binary',
    replaceWith: null,
    limitedTo: { elements: ['p-checkbox'] },
    todo: 'checkbox',
  },
  {
    replace: 'selectionMode',
    replaceWith: null,
    limitedTo: { elements: ['p-datepicker', 'p-datePicker'] },
    todo: 'datepicker-range',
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
