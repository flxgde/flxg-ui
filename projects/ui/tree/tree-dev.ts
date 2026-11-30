import { fxDevWarn } from '@flxgde/ui/private';

/** Dev-mode warning for a tree without an accessible name. */
export function warnMissingTreeName(label?: string, labelledby?: string): void {
  if (!label && !labelledby) {
    fxDevWarn('tree', 'Set `aria-label` or `aria-labelledby` so the tree has a name.');
  }
}
