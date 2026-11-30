import { percent } from './slider.math';

export interface FxSliderThumb {
  id: string;
  value: number;
  /** Lower / upper limit; a range thumb is limited by the other thumb. */
  min: number;
  max: number;
  percent: number;
  label: string | null;
  labelledby: string | null;
  /** Hidden label element of a range thumb that has `aria-labelledby`: its id and text. */
  nameId: string;
  name: string | null;
}

export interface SliderThumbOptions {
  baseId: string;
  min: number;
  max: number;
  range: boolean;
  ariaLabel: string | undefined;
  ariaLabelledby: string | undefined;
  names: [string, string];
}

/** View models of the thumbs: `aria-value*` limits, accessible names and position. */
export function buildThumbs(values: number[], o: SliderThumbOptions): FxSliderThumb[] {
  return values.map((value, i) => {
    const id = `${o.baseId}-${i}`;
    const label = o.range ? [o.ariaLabel, o.names[i]].filter(Boolean).join(' ') : o.ariaLabel;
    const own = o.ariaLabelledby;
    const nameId = `${id}-name`;
    return {
      id,
      value,
      min: i === 1 ? values[0] : o.min,
      max: i === 0 && values.length > 1 ? values[1] : o.max,
      percent: percent(value, o.min, o.max),
      label: label || null,
      labelledby: own && o.range ? `${own} ${nameId}` : (own ?? null),
      nameId,
      name: own && o.range ? o.names[i] : null,
    };
  });
}

/** Start and size of the filled part in percent (a single thumb fills from the start). */
export function fillRange(thumbs: FxSliderThumb[]): { from: number; size: number } {
  const from = thumbs.length > 1 ? thumbs[0].percent : 0;
  return { from, size: thumbs[thumbs.length - 1].percent - from };
}
