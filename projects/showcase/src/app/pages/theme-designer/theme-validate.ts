import { ThemeTokenKind } from './theme-tokens';

/** The CSS property whose grammar a token kind follows. */
const PROPERTY: Record<ThemeTokenKind, string> = {
  color: 'color',
  length: 'width',
  shadow: 'box-shadow',
  other: 'transition',
};

/** Cheap structural check, also used for stored values: no way to leave the declaration or the style element. */
export function isSafeValue(value: string): boolean {
  if (/[{};<]/.test(value)) return false;
  let depth = 0;
  for (const char of value) {
    depth += char === '(' ? 1 : char === ')' ? -1 : 0;
    if (depth < 0) return false;
  }
  return depth === 0;
}

/**
 * Whether `value` is valid for the token kind. `CSS.supports` accepts `var()` and `color-mix()`, but also an
 * unclosed function (the parser closes it at the end), hence the extra bracket check.
 */
export function isValidValue(kind: ThemeTokenKind, value: string): boolean {
  if (!isSafeValue(value)) return false;
  return typeof CSS === 'undefined' || CSS.supports(PROPERTY[kind], value);
}
