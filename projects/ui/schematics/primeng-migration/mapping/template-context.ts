/**
 * Context variables of PrimeNG template bodies and what they become in @flxgde/ui. A variable is declared as
 * `let-name` (key `$implicit`) or `let-name="key"`. Source: docs/MIGRATION.md (tree table).
 */
export interface ContextMapping {
  /** PrimeNG elements whose `body` template has this context. */
  hosts: string[];
  /** Our template directive (it also marks an already migrated template on re-runs). */
  directive: string;
  /** The `$implicit` variable (`let-rowNode`) is renamed from `from` to `to`; other names are kept. */
  implicit: { from: string; to: string; members: Record<string, string> };
  /** `let-x="rowData"`: replaced by our `node` variable, its uses `x` become `node` + `suffix`. */
  derived: { key: string; to: string; suffix: string };
  /** Keys that exist in our context under the same name. */
  same: string[];
  /** Keys without an equivalent: TODO text per key. */
  todos: Record<string, string>;
  /** PrimeNG row directives (`[ttRow]`) that have no counterpart: the body template holds the cells only. */
  rowDirectives: { names: string[]; todo: string };
}

export const treeTableBodyContext: ContextMapping = {
  hosts: ['p-treetable', 'p-treeTable'],
  directive: 'fxTreeTableRow',
  implicit: {
    from: 'rowNode',
    to: 'row',
    members: {
      level:
        '`row.level` is 1-based (PrimeNG `rowNode.level` is 0-based): check the arithmetic that uses it.',
      parent: 'FxTreeTableRow has no `parent`; use `row.node` and your own data to find it.',
      visible: 'FxTreeTableRow has no `visible`: only visible rows are rendered.',
    },
  },
  derived: { key: 'rowData', to: 'node', suffix: '.data' },
  same: ['node'],
  todos: {
    columns:
      '`columns` is not part of the `fxTreeTableRow` context; write the `<td>`s out or keep the column list in the component.',
  },
  rowDirectives: {
    names: ['ttRow', 'ttSelectableRow'],
    todo: 'Remove the `<tr>` (and `[ttRow]` / `[ttSelectableRow]`): fx-tree-table renders the row itself and the `fxTreeTableRow` template holds only the cells; selection is `selectionMode` plus `[(selection)]` on `<fx-tree-table>`.',
  },
};
