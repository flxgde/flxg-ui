/**
 * Injective id fragment: the type is part of it (`1` vs `'1'`) and every character other than
 * `[A-Za-z0-9-.!~*'()]` becomes `_` + hex (a literal `_` is escaped too), so different values never collide.
 * Building block, not part of the documented API.
 */
export function fxIdFragment(value: string | number): string {
  const encoded = encodeURIComponent(String(value)).replace(/_/g, '%5F').replace(/%/g, '_');
  return `${typeof value === 'number' ? 'n' : 's'}-${encoded}`;
}
