/** Writes a (dotted) field path of a row; does nothing when a segment on the way is missing. */
export function assignField(row: unknown, field: string, value: unknown): void {
  const keys = field.split('.');
  const last = keys.pop() as string;
  let target = row;
  for (const key of keys) {
    if (target == null) return;
    target = (target as Record<string, unknown>)[key];
  }
  if (target != null) (target as Record<string, unknown>)[last] = value;
}
