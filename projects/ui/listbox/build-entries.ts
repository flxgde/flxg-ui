import {
  FxOptionConfig,
  FxOptionGroupConfig,
  filterOptions,
  optionDisabled,
  optionLabel,
  optionValue,
} from '@flxg/ui';
import { groupChildren, groupLabel } from '@flxg/ui/private';
import { FxOptionEntry, FxOptionItem, isOptionGroup } from './listbox.types';

export interface FxEntryConfig extends FxOptionConfig<unknown>, FxOptionGroupConfig {
  /** `options` are groups. */
  group?: boolean;
  filterBy?: string;
  query?: string;
  locale?: string;
  /** Whether an option value is part of the control's value. */
  isSelected(value: unknown): boolean;
  /** Everything that is not selected yet is disabled (`selectionLimit`). */
  disableUnselected?: boolean;
}

/**
 * Turns `options` into what the option list renders: flat or grouped, filtered by `query`
 * (groups without matches are dropped). Shared by Listbox, Select and MultiSelect.
 */
export function buildEntries(options: readonly unknown[], config: FxEntryConfig): FxOptionEntry[] {
  const query = config.query ?? '';
  const toItems = (list: readonly unknown[]): FxOptionItem[] =>
    filterOptions(list, query, config.filterBy, config, config.locale).map((option) => {
      const value = optionValue(option, config);
      const label = optionLabel(option, config);
      const selected = config.isSelected(value);
      const disabled = optionDisabled(option, config) || (!!config.disableUnselected && !selected);
      return { option, label, value, disabled, selected, getLabel: () => label };
    });

  if (!config.group) return toItems(options);
  return options
    .map((group) => ({
      group,
      label: groupLabel(group, config),
      items: toItems(groupChildren(group, config)),
    }))
    .filter((entry) => entry.items.length > 0);
}

/** The options in display order (groups flattened). */
export function flattenEntries(entries: readonly FxOptionEntry[]): FxOptionItem[] {
  return entries.flatMap((entry) => (isOptionGroup(entry) ? entry.items : [entry]));
}
