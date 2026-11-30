import { FxSeverity } from '@flxgde/ui';

/** One segment of an `fx-meter-group`. */
export interface FxMeterItem {
  label: string;
  value: number;
  /** Color intent. Without `severity` and `color` the segments cycle through the severities. */
  severity?: FxSeverity;
  /** Any CSS color; wins over `severity`. */
  color?: string;
}
