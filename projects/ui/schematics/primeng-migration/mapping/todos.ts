import { cellEditingTodos } from './cell-editing';
import { eventTodos } from './event-todos';
import { serviceTodos } from './service-todos';
import type { TodoPattern } from './types';

/**
 * Patterns the schematic cannot convert safely. `text` follows `TODO(flxg-migration): ` in the
 * comment. `element` / `attribute` name the PrimeNG spot (for the coverage check against MIGRATION.md).
 * Snippets come from docs/MIGRATION.md.
 */
export const todos: TodoPattern[] = [
  ...serviceTodos,
  ...eventTodos,
  ...cellEditingTodos,
  {
    id: 'button-label',
    element: 'p-button',
    text: 'Replace by `<button fxButton (click)="…">Label</button>`: `label` becomes content, `(onClick)` becomes `(click)`, `icon` is projected content.',
  },
  {
    id: 'checkbox',
    element: 'p-checkbox',
    text: 'fx-checkbox is boolean only (drop `[binary]`); the label is projected content.',
  },
  {
    id: 'radiobutton',
    element: 'p-radiobutton',
    text: 'Wrap the radios in `<fx-radio-group [(ngModel)]>` and give each `<fx-radio value="…">` its label as content.',
  },
  {
    id: 'toast-element',
    element: 'p-toast',
    text: 'Remove the element; show toasts with `this.toast.success(summary, detail)` (field `private readonly toast = inject(FxToast)`). A `#message` template becomes the `template` option: `this.toast.show({ summary, template, data })` (context: `$implicit` = message, `dismiss`).',
  },
  {
    id: 'confirm-element',
    element: 'p-confirmDialog',
    text: 'Remove the element; use `if (await this.confirm.confirm({ message, header }))` (field `private readonly confirm = inject(FxConfirm)`).',
  },
  {
    id: 'blockui',
    element: 'p-blockui',
    text: 'Wrap the former `[target]` in `<fx-block-ui [blocked]="…">`; without a target use `fullScreen`.',
  },
  {
    id: 'tab-link',
    attribute: 'pTab',
    text: 'fx-tab is not a link: use a `<nav>` with `<a routerLink routerLinkActive>` or bind `[value]` to the URL.',
  },
  { id: 'tabs-lazy', text: 'Put the lazy body in `<ng-template fxTabContent>` inside the panel.' },
  {
    id: 'dialog-style',
    element: 'p-dialog',
    text: 'Replace `[style]="{ width }"` by `width` (or move the content into a component opened with `FxDialog`).',
  },
  {
    id: 'drawer-style',
    element: 'p-drawer',
    text: 'Replace `[style]` by `size`; `[fullScreen]="true"` becomes `position="full"`.',
  },
  {
    id: 'iconfield-position',
    element: 'p-iconfield',
    text: '`iconPosition` moves to the icon: `<fx-input-icon position="start|end">`.',
  },
  {
    id: 'inputicon-class',
    element: 'p-inputicon',
    text: 'The icon is projected content: `<fx-input-icon><i class="pi pi-search"></i></fx-input-icon>`.',
  },
  {
    id: 'datepicker-inline',
    element: 'p-datepicker',
    text: 'Inline calendar: use `<fx-calendar>` (import `FxCalendar` from `@flxg/ui/datepicker`).',
  },
  {
    id: 'datepicker-range',
    element: 'p-datepicker',
    text: 'Range values are `FxDateRange { start, end }` instead of `[from, to]`.',
  },
  {
    id: 'column-filter-template',
    element: 'p-columnFilter',
    text: 'A filter template with a multiselect becomes `filter: \'options\'` (column config) or `<fx-table-filter type="options" [options]>`.',
  },
  {
    id: 'breadcrumb-home',
    element: 'p-breadcrumb',
    text: '`homeAriaLabel` becomes `home.ariaLabel` on the `home` item.',
  },
  {
    id: 'listbox-style',
    element: 'p-listbox',
    text: '`listStyle` becomes the CSS variable `--fx-listbox-max-height`.',
  },
  {
    id: 'progressbar-style',
    element: 'p-progressbar',
    text: 'Use `color` or `--fx-progressbar-color` instead of `valueStyleClass`.',
  },
  {
    id: 'popover-trigger',
    element: 'p-popover',
    text: 'Replace `(click)="op.toggle($event)"` by `[fxPopoverTrigger]="op"`; `op.hide()` becomes `op.close()`.',
  },
  {
    id: 'menu-trigger',
    element: 'p-menu',
    text: 'Rename `[model]` to `[items]` and `[popup]` + `menu.toggle($event)` to `[fxMenuTrigger]="menu"`.',
  },
  {
    id: 'context-menu',
    element: 'p-contextMenu',
    text: 'Put `[fxContextMenuTrigger]="menu"` on the element of `[target]` (for `[global]` on an element wrapping the app content) and remove `target` / `global`; `triggerEvent` / `pressDelay` are not built.',
  },
  {
    id: 'tiered-menu',
    element: 'p-tieredMenu',
    text: 'Add the `tiered` input to `<fx-menu>` (submenus); `[popup]` + `menu.toggle($event)` becomes `[fxMenuTrigger]="menu"` on the trigger.',
  },
  {
    id: 'table-scrollable',
    element: 'p-table',
    text: 'There is no `scrollable` input: remove it, `scrollHeight` alone makes the body scroll (`virtualScroll` needs `scrollHeight`).',
  },
  {
    id: 'treetable-checkbox',
    element: 'p-treetable-checkbox',
    text: 'The checkbox is part of `<fx-tree-table-toggler [row]>`; remove this element.',
  },
  {
    id: 'selection-keys',
    element: 'p-treetable',
    text: '`selectionKeys` / `dataKey` become `[(selection)]` with nodes; expansion is the `[(expandedKeys)]` model.',
  },
  {
    id: 'badge-directive',
    attribute: 'pBadge',
    text: 'Use `<fx-badge [value]>` or `<fx-overlay-badge [value]>` around the host.',
  },
  {
    id: 'severity-unsupported',
    attribute: 'severity',
    text: '`help` and `contrast` have no equivalent: use `secondary` or override a token.',
  },
  {
    id: 'menuitem-breadcrumb',
    element: 'p-breadcrumb',
    text: 'Inside `<p-breadcrumb [model]>` use `FxBreadcrumbItem` (`@flxg/ui/breadcrumb`) instead of `FxMenuItem` (same fields plus `ariaLabel`).',
  },
  {
    id: 'selectitem',
    text: 'Replace `SelectItem` by `FxOptionItem` (`@flxg/ui/listbox`) or by plain objects with `optionLabel` / `optionValue`.',
  },
];
