import type { PropertyMapping } from './types';

/** The inputs of `pEditableColumn`; they live on the same `td` attribute, so they are limited to it. */
export const cellEditingInputs: PropertyMapping[] = [
  ['pEditableColumnField', 'fxEditableCellField'],
  ['pEditableColumnDisabled', 'fxEditableCellDisabled'],
].map(([replace, replaceWith]) => ({
  replace,
  replaceWith,
  limitedTo: { attributes: ['pEditableColumn'] },
}));
