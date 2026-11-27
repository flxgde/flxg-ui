import { isDevMode } from '@angular/core';

/** Dev-mode warning for a tree without an accessible name. */
export function warnMissingTreeName(label?: string, labelledby?: string): void {
  if (isDevMode() && !label && !labelledby) {
    console.warn('[fx-tree] Set `aria-label` or `aria-labelledby` so the tree has a name.');
  }
}
