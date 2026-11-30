import { Directive, computed, contentChild, model } from '@angular/core';
import { getPath, injectId } from '@flxgde/ui';
import { FxRowExpansion } from './table-row-expansion';
import { FxTableSelection } from './table-selection';

/** The extra data row that renders the expansion of `row`. */
interface FxDetailRow {
  row: unknown;
}

/**
 * Row expansion of `FxTable`: expanded rows are keyed by `dataKey`, detail rows are interleaved into the data.
 *
 * Base class of `FxTable` – not for direct use, may change in any release.
 */
@Directive()
export abstract class FxTableExpansion<T> extends FxTableSelection<T> {
  private readonly tableId = injectId('table');
  private readonly expansion = contentChild(FxRowExpansion);
  private readonly details = new WeakMap<object, FxDetailRow>();
  private readonly detailRows = new WeakSet<object>();

  /** Expanded rows as `{ [dataKey value]: true }`, two-way (PrimeNG `expandedRowKeys`). Needs `dataKey`. */
  readonly expandedRowKeys = model<Record<string, boolean>>({});

  protected readonly expansionTemplate = computed(() => this.expansion()?.template);
  /** Used by the CDK as `when` of the detail row definition. */
  protected readonly isDetail = (_index: number, item: unknown): boolean =>
    typeof item === 'object' && item !== null && this.detailRows.has(item);

  /** Key of a row in `expandedRowKeys`; `undefined` without `dataKey` or a value (the row cannot expand). */
  protected rowKey(row: unknown): string | undefined {
    const key = this.dataKey();
    const value = key ? getPath(row, key) : undefined;
    return value === null || value === undefined ? undefined : String(value);
  }

  protected isExpanded(row: unknown): boolean {
    const key = this.rowKey(row);
    return key !== undefined && !!this.expandedRowKeys()[key];
  }

  protected toggleExpanded(row: unknown): void {
    const key = this.rowKey(row);
    if (key === undefined) return;
    const { [key]: expanded, ...rest } = this.expandedRowKeys();
    this.expandedRowKeys.set(expanded ? rest : { ...rest, [key]: true });
  }

  /** DOM id of the detail row of `row` (target of `aria-controls`): table id plus the injectively encoded key. */
  protected detailId(row: unknown): string {
    const key = this.rowKey(row) ?? '';
    // Every char but [A-Za-z0-9] becomes `_<hex>_` (also `_` itself), so different keys never collide.
    const encoded = key.replace(/[^A-Za-z0-9]/g, (c) => `_${c.codePointAt(0)!.toString(16)}_`);
    return `${this.tableId}-detail-${encoded}`;
  }

  /** `rows` with a detail row after each expanded row; detail rows are cached so the CDK keeps them. */
  protected withDetails(rows: readonly unknown[]): readonly unknown[] {
    if (!this.expansionTemplate()) return rows;
    return rows.flatMap((row) => {
      if (typeof row !== 'object' || row === null || !this.isExpanded(row)) return [row];
      let detail = this.details.get(row);
      if (!detail) {
        detail = { row };
        this.details.set(row, detail);
        this.detailRows.add(detail);
      }
      return [row, detail];
    });
  }

  protected detailRow(item: unknown): unknown {
    return (item as FxDetailRow).row;
  }
}
