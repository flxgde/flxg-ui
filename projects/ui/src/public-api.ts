/*
 * Public API of @flxg/ui (core). Components live in secondary entry points:
 * @flxg/ui/button, @flxg/ui/input, @flxg/ui/checkbox, …
 * Building blocks shared between entry points live in @flxg/ui/private (internal).
 */
export {
  type FxConfig,
  type FxConfigInput,
  type FxLabels,
  FX_CONFIG,
  injectFxConfig,
  provideFxUi,
} from './lib/config';
export {
  type FxOptionAccessor,
  type FxOptionConfig,
  type FxOptionGroupConfig,
  filterOptions,
  fxEquals,
  optionDisabled,
  optionLabel,
  optionValue,
} from './lib/option';
export { FX_FIELD_CONTROL, type FxField, isEmptyValue } from './lib/field';
export { FxFormControl, provideFxValueAccessor } from './lib/form-control';
export { injectId } from './lib/id';
export { type FxNgControlState, injectNgControlState } from './lib/ng-control-state';
export { getPath } from './lib/path';
export { type FxOptionEntry, type FxOptionGroupItem, type FxOptionItem } from './lib/option-item';
export {
  type FxCheckState,
  type FxFlatNode,
  type FxTreeNode,
  type FxTreeSelection,
  type FxTreeSelectionMode,
} from './lib/tree';
export {
  type FxPlacement,
  type FxSeverity,
  type FxSize,
  type FxToastConfig,
  type FxToastPosition,
} from './lib/types';
