/** Key (dot paths allowed) or function. */
export type FxOptionAccessor<T, R> = string | ((option: T) => R);

/** How options are turned into label, value and disabled state (PrimeNG compatible). */
export interface FxOptionConfig<T> {
  optionLabel?: FxOptionAccessor<T, string>;
  optionValue?: FxOptionAccessor<T, unknown>;
  optionDisabled?: FxOptionAccessor<T, boolean>;
}

/** Option groups (`group` input): label + children via `optionGroupLabel` / `optionGroupChildren`. */
export interface FxOptionGroupConfig {
  /** Default `'label'`. */
  optionGroupLabel?: string;
  /** Default `'items'`. */
  optionGroupChildren?: string;
}

/** Reads `a.b.c` from an object; `undefined` when a step is missing. */
export function getPath(source: unknown, path: string): unknown {
  let current = source;
  for (const key of path.split('.')) {
    if (current === null || current === undefined) return undefined;
    current = (current as Record<string, unknown>)[key];
  }
  return current;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function read<T, R>(option: T, accessor: FxOptionAccessor<T, R>): unknown {
  return typeof accessor === 'function' ? accessor(option) : getPath(option, accessor);
}

/** Text of an option: `optionLabel`, else `option.label` for objects, else `String(option)`. */
export function optionLabel<T>(option: T, config: FxOptionConfig<T>): string {
  const raw = config.optionLabel
    ? read(option, config.optionLabel)
    : isObject(option)
      ? option['label']
      : option;
  return raw === null || raw === undefined ? '' : String(raw);
}

/**
 * Value of an option: `optionValue`; without `optionValue` and `optionLabel` an object with a
 * `value` property yields it (PrimeNG `SelectItem`), otherwise the option itself.
 */
export function optionValue<T>(option: T, config: FxOptionConfig<T>): unknown {
  if (config.optionValue) return read(option, config.optionValue);
  if (!config.optionLabel && isObject(option) && 'value' in option) return option['value'];
  return option;
}

/** `optionDisabled`, default `option.disabled`. */
export function optionDisabled<T>(option: T, config: FxOptionConfig<T>): boolean {
  if (config.optionDisabled) return !!read(option, config.optionDisabled);
  return isObject(option) && !!option['disabled'];
}

function deepEquals(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (a instanceof Date && b instanceof Date) return a.getTime() === b.getTime();
  if (Array.isArray(a) || Array.isArray(b)) {
    return (
      Array.isArray(a) &&
      Array.isArray(b) &&
      a.length === b.length &&
      a.every((v, i) => deepEquals(v, b[i]))
    );
  }
  if (!isObject(a) || !isObject(b)) return false;
  const keys = Object.keys(a);
  return (
    keys.length === Object.keys(b).length && keys.every((k) => k in b && deepEquals(a[k], b[k]))
  );
}

/** Deep equality (plain objects, arrays, `Date`) unless `dataKey` names the identifying property. */
export function fxEquals(a: unknown, b: unknown, dataKey?: string): boolean {
  if (dataKey && isObject(a) && isObject(b))
    return deepEquals(getPath(a, dataKey), getPath(b, dataKey));
  return deepEquals(a, b);
}

/** Options whose `filterBy` fields (comma separated, default: label) contain the query. */
export function filterOptions<T>(
  options: readonly T[],
  query: string,
  fields: string | undefined,
  config: FxOptionConfig<T>,
  locale?: string,
): T[] {
  const needle = query.trim().toLocaleLowerCase(locale);
  if (!needle) return [...options];
  const keys = fields
    ?.split(',')
    .map((k) => k.trim())
    .filter(Boolean);
  return options.filter((option) => {
    const texts = keys?.length
      ? keys.map((key) => String(getPath(option, key) ?? ''))
      : [optionLabel(option, config)];
    return texts.some((text) => text.toLocaleLowerCase(locale).includes(needle));
  });
}

/** Label of a group (`optionGroupLabel`, default `'label'`). */
export function groupLabel(group: unknown, config: FxOptionGroupConfig): string {
  return String(getPath(group, config.optionGroupLabel ?? 'label') ?? '');
}

/** Children of a group (`optionGroupChildren`, default `'items'`). */
export function groupChildren(group: unknown, config: FxOptionGroupConfig): unknown[] {
  const children = getPath(group, config.optionGroupChildren ?? 'items');
  return Array.isArray(children) ? children : [];
}
