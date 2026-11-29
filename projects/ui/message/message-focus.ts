const FOCUSABLE =
  'a[href], button, input:not([type=hidden]), select, textarea, [tabindex]:not([tabindex="-1"])';

function isUsable(el: HTMLElement): boolean {
  // Without `checkVisibility` (old browsers, jsdom) only the `hidden` / `inert` checks below apply.
  const visible = el.checkVisibility?.() ?? true;
  return visible && !el.hasAttribute('disabled') && !el.closest('[inert], [hidden]');
}

/**
 * Moves the focus out of `host` before it disappears: to the next visible focusable element after it, else the
 * previous one. When the page has no other focusable element the focus goes to `document.body` (nothing else is
 * left to receive it). Does nothing when the focus is not inside `host`.
 */
export function fxMoveFocusOut(host: HTMLElement, document: Document): void {
  if (!host.contains(document.activeElement)) return;
  const outside = Array.from(document.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) => !host.contains(el) && isUsable(el),
  );
  const next = outside.find(
    (el) => host.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING,
  );
  const target = next ?? outside.at(-1);
  if (target) target.focus();
  else (document.activeElement as HTMLElement).blur();
}
