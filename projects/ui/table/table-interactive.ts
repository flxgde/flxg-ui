// Event helpers shared by selectable rows and sortable headers (not part of the public API).

/**
 * Controls inside a row whose events never toggle it: native controls, ARIA widgets (`fx-select`, `fx-toggle`,
 * `fx-multiselect` render a native `button` with `role` combobox / switch) and anything else in the tab order.
 */
const INTERACTIVE = [
  'a[href]',
  'button',
  'input',
  'select',
  'textarea',
  'label',
  'summary',
  '[contenteditable="true"]',
  '[data-fx-editable]',
  '[tabindex]:not([tabindex^="-"])',
  ...[
    'button',
    'checkbox',
    'link',
    'combobox',
    'switch',
    'menuitem',
    'option',
    'radio',
    'slider',
    'textbox',
  ].map((role) => `[role="${role}"]`),
].join(',');

/** Whether the event came from a control inside the row (not from the row itself or plain cell content). */
export function fromInteractive(event: Event): boolean {
  const row = event.currentTarget as HTMLElement;
  const hit = (event.target as HTMLElement | null)?.closest?.(INTERACTIVE);
  return !!hit && row.contains(hit) && hit !== row;
}

/** Whether the user has selected text inside the row (a drag ends in a click that must not toggle it). */
export function hasTextSelectionIn(row: HTMLElement): boolean {
  const selection = row.ownerDocument.defaultView?.getSelection();
  if (!selection || selection.isCollapsed) return false;
  return row.contains(selection.anchorNode) || row.contains(selection.focusNode);
}
