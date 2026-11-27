import type { AttributeMapping, PropertyMapping, TodoPattern } from './types';
import { reorderTodos } from './reorder';

const ROW_EDITING = ['pEditableRow', 'pInitEditableRow', 'pSaveEditableRow', 'pCancelEditableRow'];
const onCell = { attributes: ['pEditableColumn'] };
const onTable = { elements: ['p-table'] };

/** Cell editing (`pEditableColumn`); row editing is not built and only gets TODOs. */
export const cellEditingInputs: PropertyMapping[] = [
  { replace: 'pEditableColumnField', replaceWith: 'fxEditableCellField', limitedTo: onCell },
  { replace: 'pEditableColumnDisabled', replaceWith: 'fxEditableCellDisabled', limitedTo: onCell },
  {
    replace: 'pEditableColumnRowIndex',
    replaceWith: null,
    limitedTo: onCell,
    todo: 'editable-row-index',
  },
  {
    replace: 'pFocusCellSelector',
    replaceWith: null,
    limitedTo: onCell,
    todo: 'editable-focus-selector',
  },
  { replace: 'editMode', replaceWith: null, limitedTo: onTable, todo: 'row-editing-mode' },
  { replace: 'editingRowKeys', replaceWith: null, limitedTo: onTable, todo: 'row-editing-table' },
];

export const cellEditingAttributes: AttributeMapping[] = [
  { replace: 'pEditableColumn', replaceWith: 'fxEditableCell' },
  ...ROW_EDITING.map((replace) => ({
    replace,
    replaceWith: null,
    todo: `row-editing-${replace}`,
  })),
];

const rowEditing =
  'Row editing is not built (only cell editing: `fxEditableCell`): edit in your own way.';

export const cellEditingTodos: TodoPattern[] = [
  ...reorderTodos,
  {
    id: 'edit-event',
    text: '`(editInit)` / `(editComplete)` / `(editCancel)` emit `{ row, field, index, originalEvent }`: the PrimeNG `data` is `row`, `index` is the index within the page (`-1` when the row left the page) and `originalEvent` is also set on `editInit`.',
  },
  {
    id: 'editable-row-index',
    attribute: 'pEditableColumnRowIndex',
    text: 'Not needed: the table provides the row index in the edit events.',
  },
  {
    id: 'editable-focus-selector',
    attribute: 'pFocusCellSelector',
    text: 'Not built: the first input, textarea, select, button, combobox or focusable element of the editor gets the focus.',
  },
  { id: 'row-editing-table', text: rowEditing },
  {
    id: 'row-editing-mode',
    text: 'Only cell editing exists and `editMode` is gone: remove it (row editing, `editMode="row"`, is not built).',
  },
  ...ROW_EDITING.map((attribute) => ({
    id: `row-editing-${attribute}`,
    attribute,
    text: rowEditing,
  })),
];
