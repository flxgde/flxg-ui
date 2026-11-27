import type { PropertyMapping, TodoPattern } from './types';

/** Column reorder: `pReorderableColumn` itself is an attribute row (`columnField`), see `attributes.ts`. */
export const reorderInputs: PropertyMapping[] = [
  {
    replace: 'pReorderableColumnDisabled',
    replaceWith: 'fxReorderableColumnDisabled',
    limitedTo: { attributes: ['pReorderableColumn'] },
  },
];

export const reorderTodos: TodoPattern[] = [
  {
    id: 'column-field',
    attribute: 'pReorderableColumn',
    text: 'Set the column `field`: `<th [fxReorderableColumn]="column.field">` (PrimeNG `pReorderableColumn` has no value) inside a header that loops over the `columns` of the `fxTableHeader` context.',
  },
  {
    id: 'column-reorder-event',
    text: '`(columnReorder)` emits `{ previousIndex, currentIndex, columns }`, PrimeNG `(onColReorder)` emitted `{ dragIndex, dropIndex, columns }`: rename the properties you read (`dragIndex` -> `previousIndex`, `dropIndex` -> `currentIndex`).',
  },
];
