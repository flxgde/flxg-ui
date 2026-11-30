/**
 * One option as the option list sees it, computed by the owning control from `options`, the
 * accessors and its value. `getLabel` makes it usable by the CDK `ListKeyManager` (typeahead).
 * Appears in the signatures of select-like controls.
 */
export interface FxOptionItem {
  option: unknown;
  label: string;
  value: unknown;
  disabled: boolean;
  selected: boolean;
  getLabel(): string;
}

/** A group with its (filtered) options. */
export interface FxOptionGroupItem {
  group: unknown;
  label: string;
  items: FxOptionItem[];
}

/** An option or a group of options. */
export type FxOptionEntry = FxOptionItem | FxOptionGroupItem;
