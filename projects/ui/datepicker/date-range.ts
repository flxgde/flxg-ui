/** Value of a range picker. While picking, `end` is `null`; "no value" is `null`, not an empty range. */
export interface FxDateRange {
  start: Date | null;
  end: Date | null;
}
