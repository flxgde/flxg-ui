/**
 * Context keys of the PrimeNG `p-table` body template that are named differently in `fxTableRow`
 * (`let-i="rowIndex"` -> `let-i="index"`); the variable keeps its name, so no reads change.
 */
export interface KeyMapping {
  hosts: string[];
  directive: string;
  /** PrimeNG key -> our key. */
  keys: Record<string, string>;
  /** TODO text per PrimeNG key, reported once per template when the key is rewritten. */
  notes: Record<string, string>;
}

export const tableBodyContext: KeyMapping = {
  hosts: ['p-table'],
  directive: 'fxTableRow',
  keys: { rowIndex: 'index' },
  notes: {
    rowIndex:
      '`index` counts within the current page; PrimeNG `rowIndex` included the page offset (`first`) when the table had a paginator: add the offset yourself if you need the position in `value`.',
  },
};
