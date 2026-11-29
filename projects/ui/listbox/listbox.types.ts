import { TemplateRef } from '@angular/core';

/**
 * One option as the option list sees it, computed by the owning control from `options`, the
 * accessors and its value. `getLabel` makes it usable by the CDK `ListKeyManager` (typeahead).
 * Building block for select / multiselect, not part of the documented API.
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

export type FxOptionEntry = FxOptionItem | FxOptionGroupItem;

export function isOptionGroup(entry: FxOptionEntry): entry is FxOptionGroupItem {
  return 'items' in entry;
}

/** What the option list renders: options with their position in the flat list, group headers. */
export type FxOptionRow =
  | { kind: 'header'; id: string; group: FxOptionGroupItem }
  | { kind: 'option'; item: FxOptionItem; index: number };

/** Options (`header` unset) in display order, or one group with its header. */
export interface FxOptionBlock {
  header?: { id: string; group: FxOptionGroupItem };
  options: Extract<FxOptionRow, { kind: 'option' }>[];
}

export interface FxOptionContext {
  // `any` so `let-city` in templates is not `unknown` (PrimeNG templates are untyped as well).
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  $implicit: any;
  selected: boolean;
}

export interface FxOptionGroupContext {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  $implicit: any;
}

export type FxOptionTemplateRef = TemplateRef<FxOptionContext>;
export type FxOptionGroupTemplateRef = TemplateRef<FxOptionGroupContext>;

/** Why a dropdown closed. */
export type FxDropdownCloseReason = 'escape' | 'tab' | 'outside' | 'programmatic';
