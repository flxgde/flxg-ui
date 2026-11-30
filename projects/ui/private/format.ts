/**
 * Replaces `{0}`, `{1}`, … (array) or `{name}` (record) in `template`; unknown placeholders stay as they are.
 * Building block, not part of the documented API.
 */
export function fxFormat(
  template: string,
  values: readonly unknown[] | Readonly<Record<string, unknown>>,
): string {
  const has = (key: string): boolean =>
    Array.isArray(values)
      ? /^\d+$/.test(key) && Number(key) < values.length
      : Object.hasOwn(values, key);
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    has(key) ? String((values as Record<string, unknown>)[key]) : match,
  );
}
