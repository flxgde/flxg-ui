/** Argument of `FxMenuItem.command` (PrimeNG `MenuItemCommandEvent` shape). */
export interface FxMenuItemCommandEvent {
  /** The DOM event that triggered the item (always a click; on link items `fx-menu` turns Space into a click). */
  originalEvent: Event;
  item: FxMenuItem;
}

/** Entry of an `fx-menu` (compatible with the common PrimeNG `MenuItem` fields). */
export interface FxMenuItem {
  id?: string;
  label?: string;
  /** CSS class of an icon font, e.g. `pi pi-pencil`. */
  icon?: string;
  /** Accessible name for items without a visible `label`. */
  ariaLabel?: string;
  command?: (event: FxMenuItemCommandEvent) => void;
  disabled?: boolean;
  /** `false` hides the item. */
  visible?: boolean;
  /** Renders a divider instead of an item. */
  separator?: boolean;
  /** Destructive action styling. */
  danger?: boolean;
  /**
   * Nested items. In `fx-menu` the item becomes a non-interactive **group**: its `label` is the group heading,
   * followed by the children (one level deep, like `p-menu`). With `tiered` on `fx-menu`, or anywhere below the root list (inside a group or a
   * submenu), the item opens a submenu instead (any depth).
   */
  items?: FxMenuItem[];
  /** Router link (`RouterLink`); only needs `provideRouter` when such an item is rendered. */
  routerLink?: string | unknown[];
  queryParams?: Record<string, unknown>;
  fragment?: string;
  /** Plain link. */
  url?: string;
  /** Link target; `_blank` always adds `rel="noopener"` (no opt-out). */
  target?: string;
}
