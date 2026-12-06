import {
  EnvironmentProviders,
  InjectionToken,
  inject,
  makeEnvironmentProviders,
} from '@angular/core';
import { validLocale } from './locale';
import { FxSize, FxToastConfig } from './types';

/** User-facing texts used inside components (screen reader labels, default buttons …). */
export interface FxLabels {
  loading: string;
  /** `aria-label` of the breadcrumb navigation. */
  breadcrumb: string;
  close: string;
  /** Remove button of chips. */
  remove: string;
  toggle: string;
  /** Default accept button of confirm dialogs. */
  accept: string;
  /** Default reject button of confirm dialogs. */
  reject: string;
  /** Select / multiselect: no options at all. */
  noOptions: string;
  /** Select / multiselect: the filter matched nothing. */
  noResults: string;
  /** Table: no rows to show. */
  noRecords: string;
  /** `aria-label` of the filter input. */
  filter: string;
  selectAll: string;
  /** Table row checkbox `aria-label`. */
  selectRow: string;
  /** Table: screen reader header of the selection column (single mode) and of the expansion column. */
  selectColumn: string;
  expansionColumn: string;
  /** Table expansion toggle `aria-label` while the row is collapsed / expanded. */
  expandRow: string;
  collapseRow: string;
  /** Table: `aria-description` of an editable cell. */
  editCell: string;
  /** Table: `aria-description` of a reorderable column header. */
  reorderColumn: string;
  /** Table: live announcement after a column moved, `{0}` = column, `{1}` = new position, `{2}` = column count. */
  columnMoved: string;
  /** Clear button of select / multiselect. */
  clear: string;
  /** Multiselect summary, `{0}` = count. */
  itemsSelected: string;
  /** Table paginator: `aria-label` of the navigation and its buttons. */
  pagination: string;
  firstPage: string;
  previousPage: string;
  nextPage: string;
  lastPage: string;
  /** Table paginator report, placeholders `{first}`, `{last}`, `{totalRecords}`, `{currentPage}`, `{totalPages}`, `{rows}`. */
  paginatorReport: string;
  /** `aria-label` of a page button, `{0}` = page number. */
  pageN: string;
  /** `aria-label` of the rows-per-page select. */
  rowsPerPage: string;
  /** Table column filter button and input, `{0}` = column header. */
  filterColumn: string;
  yes: string;
  no: string;
  /** Table filter panel: title, "clear all" button, footer button (`{0}` = number of results). */
  filters: string;
  clearAll: string;
  /** Footer button of the filter panel, `{0}` = number of results (not 1). */
  showResults: string;
  /** Footer button for exactly one result. */
  showResultsOne: string;
  /** Screen reader text of the badge on the filters button, `{0}` = number of active filters. */
  activeFilters: string;
  /** Same for exactly one active filter. */
  activeFiltersOne: string;
  /** Datepicker: `aria-label` of the calendar button and the popup. */
  chooseDate: string;
  /** Calendar navigation buttons: day view (months), month view (years), year view (decades). */
  previousMonth: string;
  nextMonth: string;
  previousYear: string;
  nextYear: string;
  previousDecade: string;
  nextDecade: string;
  /** Calendar: "today" button of the button bar. */
  today: string;
  /** Calendar time fields. */
  hour: string;
  minute: string;
  /** Datepicker: error text for typed text that is not a date. */
  invalidDate: string;
  /** Range slider: `aria-label` of the lower / upper thumb. */
  sliderMin: string;
  sliderMax: string;
}

export interface FxConfig {
  /** Default size for controls that do not set `size` explicitly. */
  size: FxSize;
  /**
   * BCP 47 locale for number / date formatting. Defaults to the browser locale. `provideFxUi` replaces an invalid
   * tag (`de_DE`) with the browser locale and warns in dev mode.
   */
  locale: string | undefined;
  /** First day of the week for calendars, `0` = Sunday … `6` = Saturday. Default: from the locale (`Intl`). */
  firstDayOfWeek: number | undefined;
  labels: FxLabels;
  toast: FxToastConfig;
}

export const FX_DEFAULT_CONFIG: FxConfig = {
  size: 'md',
  locale: undefined,
  firstDayOfWeek: undefined,
  labels: {
    loading: 'Loading',
    breadcrumb: 'Breadcrumb',
    close: 'Close',
    remove: 'Remove',
    toggle: 'Toggle',
    accept: 'OK',
    reject: 'Cancel',
    noOptions: 'No options',
    noResults: 'No results found',
    noRecords: 'No records found',
    filter: 'Filter',
    selectAll: 'Select all',
    selectRow: 'Select row',
    selectColumn: 'Selection',
    expansionColumn: 'Row expansion',
    expandRow: 'Expand row',
    collapseRow: 'Collapse row',
    editCell: 'Press Enter to edit',
    reorderColumn: 'Press Alt and the left or right arrow key to move the column',
    columnMoved: '{0} moved to position {1} of {2}',
    clear: 'Clear',
    itemsSelected: '{0} items selected',
    pagination: 'Pagination',
    firstPage: 'First page',
    previousPage: 'Previous page',
    nextPage: 'Next page',
    lastPage: 'Last page',
    paginatorReport: 'Showing {first} to {last} of {totalRecords}',
    pageN: 'Page {0}',
    rowsPerPage: 'Rows per page',
    filterColumn: 'Filter {0}',
    yes: 'Yes',
    no: 'No',
    filters: 'Filters',
    clearAll: 'Clear all',
    showResults: 'Show {0} results',
    showResultsOne: 'Show 1 result',
    activeFilters: '{0} active filters',
    activeFiltersOne: '1 active filter',
    chooseDate: 'Choose date',
    previousMonth: 'Previous month',
    nextMonth: 'Next month',
    previousYear: 'Previous year',
    nextYear: 'Next year',
    previousDecade: 'Previous decade',
    nextDecade: 'Next decade',
    today: 'Today',
    hour: 'Hour',
    minute: 'Minute',
    invalidDate: 'Invalid date',
    sliderMin: 'Minimum',
    sliderMax: 'Maximum',
  },
  toast: { position: 'top-right', life: 8000 },
};

/** Provide it with `provideFxUi`, not directly: only that validates the locale. */
export const FX_CONFIG = new InjectionToken<FxConfig>('FX_CONFIG', {
  providedIn: 'root',
  factory: () => FX_DEFAULT_CONFIG,
});

export type FxConfigInput = Partial<Omit<FxConfig, 'labels' | 'toast'>> & {
  labels?: Partial<FxLabels>;
  toast?: Partial<FxToastConfig>;
};

/**
 * Global defaults for @flxgde/ui. Optional – every component works without it.
 *
 * ```ts
 * bootstrapApplication(App, { providers: [provideFxUi({ locale: 'de-DE', labels: { close: 'Schließen' } })] });
 * ```
 */
export function provideFxUi(config: FxConfigInput = {}): EnvironmentProviders {
  const merged: FxConfig = {
    ...FX_DEFAULT_CONFIG,
    ...config,
    locale: validLocale(config.locale),
    labels: { ...FX_DEFAULT_CONFIG.labels, ...config.labels },
    toast: { ...FX_DEFAULT_CONFIG.toast, ...config.toast },
  };
  return makeEnvironmentProviders([{ provide: FX_CONFIG, useValue: merged }]);
}

export function injectFxConfig(): FxConfig {
  return inject(FX_CONFIG);
}
