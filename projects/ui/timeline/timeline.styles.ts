import { FxTimelineAlign, FxTimelineLayout } from './timeline.types';

const LINE = 'bg-[var(--fx-timeline-line,var(--fx-border-strong))] ';

const DOT =
  'block size-(--fx-timeline-marker-size,0.875rem) shrink-0 rounded-full border-2 border-fx-primary bg-fx-bg ';

export type FxTimelineSide = 'start' | 'end';

/** Class strings of one timeline. `symmetric` reserves the opposite column / row, which keeps the line centered. */
export interface FxTimelineClasses {
  readonly list: string;
  readonly item: (side: FxTimelineSide) => string;
  readonly separator: string;
  readonly dot: string;
  readonly connector: string;
  readonly symmetric: boolean;
  readonly opposite: (side: FxTimelineSide) => string;
  readonly content: (side: FxTimelineSide) => string;
}

/** Classes for a layout / alignment combination. */
export function timelineClasses(
  layout: FxTimelineLayout,
  align: FxTimelineAlign,
  hasOpposite: boolean,
): FxTimelineClasses {
  const symmetric = hasOpposite || align === 'alternate';
  if (layout === 'horizontal') {
    return {
      list: 'flex ',
      item: (side) =>
        'grid min-w-40 flex-1 ' +
        (symmetric
          ? 'grid-rows-[1fr_auto_1fr]'
          : side === 'end'
            ? 'grid-rows-[auto_1fr]'
            : 'grid-rows-[1fr_auto]'),
      separator: 'flex items-center ',
      dot: DOT,
      connector: `h-0.5 flex-1 ${LINE}`,
      symmetric,
      opposite: (side) => (side === 'end' ? 'self-end pb-3 ' : 'pt-3 '),
      content: (side) => (side === 'end' ? 'pe-3 pt-3 ' : 'self-end pe-3 pb-3 '),
    };
  }
  return {
    list: 'flex flex-col ',
    item: (side) =>
      'grid ' +
      (symmetric
        ? 'grid-cols-[1fr_auto_1fr]'
        : side === 'end'
          ? 'grid-cols-[auto_1fr]'
          : 'grid-cols-[1fr_auto]'),
    separator: 'flex flex-col items-center ',
    dot: DOT,
    connector: `min-h-4 w-0.5 flex-1 ${LINE}`,
    symmetric,
    opposite: (side) => (side === 'end' ? 'pe-3 pb-6 text-end ' : 'ps-3 pb-6 '),
    content: (side) => (side === 'end' ? 'ps-3 pb-6 ' : 'pe-3 pb-6 text-end '),
  };
}
