/** Sidebar entries; `path` must match a route in app.routes.ts. */
export interface NavItem {
  path: string;
  label: string;
  group: 'Start' | 'Form' | 'Display' | 'Layout' | 'Overlay';
}

export const NAV: NavItem[] = [
  { path: 'getting-started', label: 'Getting started', group: 'Start' },
  { path: 'theming', label: 'Theming', group: 'Start' },
  { path: 'theme-designer', label: 'Theme designer', group: 'Start' },
  { path: 'forms', label: 'Forms integration', group: 'Start' },
  { path: 'button', label: 'Button', group: 'Form' },
  { path: 'input', label: 'Input', group: 'Form' },
  { path: 'field', label: 'Field', group: 'Form' },
  { path: 'checkbox', label: 'Checkbox', group: 'Form' },
  { path: 'radio', label: 'Radio', group: 'Form' },
  { path: 'select', label: 'Select', group: 'Form' },
  { path: 'multiselect', label: 'MultiSelect', group: 'Form' },
  { path: 'select-button', label: 'SelectButton', group: 'Form' },
  { path: 'listbox', label: 'Listbox', group: 'Form' },
  { path: 'toggle', label: 'Toggle', group: 'Form' },
  { path: 'datepicker', label: 'DatePicker', group: 'Form' },
  { path: 'tag', label: 'Tag & Badge', group: 'Display' },
  { path: 'spinner', label: 'Spinner', group: 'Display' },
  { path: 'avatar', label: 'Avatar', group: 'Display' },
  { path: 'chip', label: 'Chip', group: 'Display' },
  { path: 'meter-group', label: 'Meter Group', group: 'Display' },
  { path: 'progressbar', label: 'ProgressBar', group: 'Display' },
  { path: 'message', label: 'Message', group: 'Display' },
  { path: 'skeleton', label: 'Skeleton', group: 'Display' },
  { path: 'table', label: 'Table', group: 'Display' },
  { path: 'tree', label: 'Tree', group: 'Display' },
  { path: 'tree-table', label: 'Tree Table', group: 'Display' },
  { path: 'organization-chart', label: 'Organization Chart', group: 'Display' },
  { path: 'card', label: 'Card', group: 'Layout' },
  { path: 'panel', label: 'Panel', group: 'Layout' },
  { path: 'divider', label: 'Divider', group: 'Layout' },
  { path: 'tabs', label: 'Tabs', group: 'Layout' },
  { path: 'stepper', label: 'Stepper', group: 'Layout' },
  { path: 'breadcrumb', label: 'Breadcrumb', group: 'Layout' },
  { path: 'toast', label: 'Toast', group: 'Overlay' },
  { path: 'block-ui', label: 'Block UI', group: 'Overlay' },
  { path: 'dialog', label: 'Dialog & Confirm', group: 'Overlay' },
  { path: 'drawer', label: 'Drawer', group: 'Overlay' },
  { path: 'tooltip', label: 'Tooltip', group: 'Overlay' },
  { path: 'popover', label: 'Popover', group: 'Overlay' },
  { path: 'menu', label: 'Menu', group: 'Overlay' },
];
