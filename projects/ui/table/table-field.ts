/** Reads a (dotted) field path from a row, e.g. `address.city`; `undefined` when a segment is missing. */
export function resolveField(row: unknown, field: string): unknown {
  let value = row;
  for (const key of field.split('.')) {
    if (value == null) return undefined;
    value = (value as Record<string, unknown>)[key];
  }
  return value;
}
