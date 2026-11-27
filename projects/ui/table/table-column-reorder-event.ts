import { FxTableColumn } from './column';

/** Payload of the table's `columnReorder` output (PrimeNG: `{ dragIndex, dropIndex, columns }`). */
export interface FxColumnReorderEvent {
  /** Index of the moved column before the move (within all columns). */
  previousIndex: number;
  /** Index of the moved column after the move. */
  currentIndex: number;
  /** All columns in the new order. */
  columns: readonly FxTableColumn[];
}
