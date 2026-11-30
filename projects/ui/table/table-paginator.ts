import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { injectFxConfig } from '@flxgde/ui';
import { fxFormat } from '@flxgde/ui/private';
import { FxSelect } from '@flxgde/ui/select';
import { clampFirst, formatReport, pageCount, pageWindow } from './table-page';
import {
  PAGINATOR_BUTTON,
  PAGINATOR_PAGES,
  PAGINATOR_REPORT,
  PAGINATOR_ROOT,
} from './table-paginator.styles';

/** The page the paginator moves to: index of the first row and the page size. */
export interface FxPageEvent {
  first: number;
  rows: number;
}

/** Paginator of `fx-table`: first / previous / page buttons / next / last, rows per page and a report text. */
@Component({
  selector: 'fx-table-paginator',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxSelect],
  host: { class: PAGINATOR_ROOT, '[attr.aria-label]': 'labels.pagination', role: 'navigation' },
  templateUrl: './table-paginator.html',
})
export class FxTablePaginator {
  protected readonly labels = injectFxConfig().labels;
  protected readonly styles = {
    pages: PAGINATOR_PAGES,
    report: PAGINATOR_REPORT,
    button: PAGINATOR_BUTTON,
  };

  /** Index of the first row of the current page. */
  readonly first = input(0);
  /** Page size. */
  readonly rows = input.required<number>();
  /** Number of records after filtering. */
  readonly total = input(0);
  readonly rowsPerPageOptions = input<readonly number[]>();
  /** See `FxTable.reportTemplate`. */
  readonly reportTemplate = input<string>();
  readonly pageChange = output<FxPageEvent>();

  protected readonly count = computed(() => pageCount(this.total(), this.rows()));
  protected readonly page = computed(() => Math.floor(this.first() / this.rows()));
  protected readonly window = computed(() => pageWindow(this.page(), this.count(), 5));
  protected readonly report = computed(() => {
    const template = this.reportTemplate();
    return template ? formatReport(template, this.first(), this.rows(), this.total()) : null;
  });

  protected pageLabel(page: number): string {
    return fxFormat(this.labels.pageN, [page + 1]);
  }

  protected go(page: number): void {
    const target = Math.min(Math.max(0, page), this.count() - 1);
    this.pageChange.emit({ first: target * this.rows(), rows: this.rows() });
  }

  protected setRows(value: unknown): void {
    const rows = Number(value);
    if (!rows || rows === this.rows()) return;
    const first = clampFirst(Math.floor(this.first() / rows) * rows, this.total(), rows);
    this.pageChange.emit({ first, rows });
  }
}
