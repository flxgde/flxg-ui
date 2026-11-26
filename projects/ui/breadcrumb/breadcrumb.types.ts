/** Entry of an `fx-breadcrumb` (the common PrimeNG `MenuItem` fields). */
export interface FxBreadcrumbItem {
  label?: string;
  /** CSS class of an icon font, e.g. `pi pi-home`. */
  icon?: string;
  /** Accessible name for items without a visible `label` (e.g. an icon-only home item). */
  ariaLabel?: string;
  /** Router link; needs `@angular/router` and a router provider in the app. Without a router it is joined into an `href`. */
  routerLink?: string | unknown[];
  /** Plain link. */
  url?: string;
  target?: string;
  disabled?: boolean;
  /** Renders a button instead of a link. */
  command?: () => void;
}
