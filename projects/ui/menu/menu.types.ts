/** Entry of an `fx-menu` (compatible with the common PrimeNG `MenuItem` fields). */
export interface FxMenuItem {
  label?: string;
  /** CSS class of an icon font, e.g. `pi pi-pencil`. */
  icon?: string;
  command?: () => void;
  disabled?: boolean;
  /** Renders a divider instead of an item. */
  separator?: boolean;
  /** Destructive action styling. */
  danger?: boolean;
}
