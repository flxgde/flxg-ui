import { ApiRow } from '../../shared';

export const TABLE_REORDER_API: ApiRow[] = [
  {
    kind: 'input',
    name: 'reorderableColumns',
    type: 'boolean',
    default: 'false',
    description:
      'Lets the user reorder the columns by dragging a header cell or with Alt + Arrow left / right on a focused header (PrimeNG `reorderableColumns`). Needs `columns`; selection and expansion columns keep their place. The order is stored in `state.columnOrder`.',
  },
  {
    kind: 'output',
    name: '(columnReorder)',
    type: 'FxColumnReorderEvent',
    description:
      'Emitted after a column moved: `previousIndex`, `currentIndex` and the `columns` in the new order (PrimeNG `onColReorder`).',
  },
  {
    kind: 'property',
    name: 'state.columnOrder',
    type: 'string[]',
    description:
      'Column fields in display order. Unknown fields are ignored and new columns are appended, so a stored order survives changed columns.',
  },
  {
    kind: 'input',
    name: 'th[fxReorderableColumn]',
    type: 'string',
    description:
      'Template mode (PrimeNG `pReorderableColumn`): makes a header cell of `fxTableHeader` draggable; the value is the column `field`. Loop over the `columns` of the header template context so the cells follow the order. Config mode needs no directive.',
  },
  {
    kind: 'input',
    name: 'fxReorderableColumnDisabled',
    type: 'boolean',
    default: 'false',
    description: 'Keeps this column in place (PrimeNG `pReorderableColumnDisabled`).',
  },
];
