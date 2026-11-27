import type { TodoPattern } from './types';

/** Column reorder (`pReorderableColumn`): the value-less attribute needs the column `field`, so it is a TODO. */
export const reorderTodos: TodoPattern[] = [
  {
    id: 'reorderable-column',
    attribute: 'pReorderableColumn',
    text: 'Use `<th [fxReorderableColumn]="column.field">` (the value is the column `field`) and `[fxReorderableColumnDisabled]` inside a header that loops over the `columns` of the `fxTableHeader` context; set `reorderableColumns` and `(columnReorder)` (`{ previousIndex, currentIndex, columns }`) on `fx-table`.',
  },
];
