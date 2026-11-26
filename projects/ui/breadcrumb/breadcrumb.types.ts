/** Entry of an `fx-breadcrumb` (the common PrimeNG `MenuItem` fields). */
export interface FxBreadcrumbItem {
  label?: string;
  /** CSS class of an icon font, e.g. `pi pi-home`. */
  icon?: string;
  /** Accessible name for items without a visible `label` (e.g. an icon-only home item). */
  ariaLabel?: string;
  /** Router link (`RouterLink`); `fx-breadcrumb` requires `provideRouter`. */
  routerLink?: string | unknown[];
  /** Plain link. */
  url?: string;
  target?: string;
  disabled?: boolean;
  /** Renders a button instead of a link. */
  command?: () => void;
}
