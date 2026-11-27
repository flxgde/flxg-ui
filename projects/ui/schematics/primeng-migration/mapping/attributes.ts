import { cellEditingAttributes } from './cell-editing';
import type { AttributeMapping } from './types';

/** Attribute directives; `pTemplate` is handled by `templates.ts`. */
export const attributes: AttributeMapping[] = [
  { replace: 'pButton', replaceWith: 'fxButton' },
  { replace: 'pInputText', replaceWith: 'fxInput' },
  { replace: 'pTextarea', replaceWith: 'fxInput' },
  { replace: 'pInputTextarea', replaceWith: 'fxInput' },
  { replace: 'pTooltip', replaceWith: 'fxTooltip' },
  { replace: 'pSortableColumn', replaceWith: 'fxSortable' },
  { replace: 'pSelectableRow', replaceWith: 'fxSelectableRow' },
  { replace: 'pRowToggler', replaceWith: 'fxRowToggler' },
  ...cellEditingAttributes,
  { replace: 'pReorderableColumn', replaceWith: null, todo: 'reorderable-column' },
  { replace: 'pReorderableColumnDisabled', replaceWith: null, todo: 'reorderable-column' },
  { replace: 'pTab', replaceWith: null, todo: 'tab-link' },
  { replace: 'pBadge', replaceWith: null, todo: 'badge-directive' },
];
