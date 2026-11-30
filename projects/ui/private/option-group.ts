import { FxOptionGroupConfig } from '@flxg/ui';
import { getPath } from './path';

/** Label of a group (`optionGroupLabel`, default `'label'`). */
export function groupLabel(group: unknown, config: FxOptionGroupConfig): string {
  return String(getPath(group, config.optionGroupLabel ?? 'label') ?? '');
}

/** Children of a group (`optionGroupChildren`, default `'items'`). */
export function groupChildren(group: unknown, config: FxOptionGroupConfig): unknown[] {
  const children = getPath(group, config.optionGroupChildren ?? 'items');
  return Array.isArray(children) ? children : [];
}
