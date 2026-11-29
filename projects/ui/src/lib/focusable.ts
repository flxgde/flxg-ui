/**
 * Tabbable candidates (selector): links, form controls, buttons, editable and `tabindex` elements, minus disabled
 * ones and `tabindex="-1"`. Visibility is not checked. Building block, not part of the documented API.
 */
export const FX_FOCUSABLE =
  ':is(a[href], button, input:not([type=hidden]), select, textarea, [contenteditable]:not([contenteditable=false]), [tabindex]):not([disabled], [tabindex="-1"])';
