const FOCUSABLE = 'a[href], button, input, select, textarea, [tabindex]';

function isFocusable(el: HTMLElement): boolean {
  return !el.hasAttribute('disabled') && el.tabIndex >= 0 && !el.closest('[inert], [hidden]');
}

/**
 * Moves the focus out of `host` before it disappears: to the next focusable element after it, else to the
 * previous one. Does nothing when the focus is not inside `host`.
 */
export function fxMoveFocusOut(host: HTMLElement): void {
  if (!host.contains(document.activeElement)) return;
  const all = Array.from(document.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(isFocusable);
  const outside = all.filter((el) => !host.contains(el));
  const next = outside.find(
    (el) => host.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING,
  );
  (next ?? outside.at(-1))?.focus();
}
