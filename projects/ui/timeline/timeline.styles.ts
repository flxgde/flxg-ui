import { FxTimelineAlign, FxTimelineLayout } from './timeline.types';

const LINE = 'bg-[var(--fx-timeline-line,var(--fx-border-strong))] ';

const DOT =
  'block size-(--fx-timeline-marker-size,0.875rem) shrink-0 rounded-full border-2 border-fx-primary bg-fx-bg ';

export type TimelineSide = 'start' | 'end';

/** Class strings of one timeline. `symmetric` reserves the opposite column / row, which keeps the line centered. */
export interface TimelineClasses {
  readonly list: string;
  readonly item: (side: TimelineSide) => string;
  readonly separator: string;
  readonly dot: string;
  readonly connector: string;
  readonly symmetric: boolean;
  readonly opposite: (side: TimelineSide) => string;
  readonly content: (side: TimelineSide) => string;
}

/** Classes for a layout / alignment combination. */
export function timelineClasses(
  layout: FxTimelineLayout,
  align: FxTimelineAlign,
  hasOpposite: boolean,
): TimelineClasses {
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
      separator: 'order-2 flex items-center ',
      dot: DOT,
      connector: `h-0.5 flex-1 ${LINE}`,
      symmetric,
      opposite: (side) => (side === 'end' ? 'order-1 self-end pb-3 ' : 'order-3 pt-3 '),
      content: (side) => (side === 'end' ? 'order-3 pe-3 pt-3 ' : 'order-1 self-end pe-3 pb-3 '),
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
    separator: 'order-2 flex flex-col items-center ',
    dot: DOT,
    connector: `min-h-4 w-0.5 flex-1 ${LINE}`,
    symmetric,
    opposite: (side) => (side === 'end' ? 'order-1 pe-3 pb-6 text-end ' : 'order-3 ps-3 pb-6 '),
    content: (side) => (side === 'end' ? 'order-3 ps-3 pb-6 ' : 'order-1 pe-3 pb-6 text-end '),
  };
}
