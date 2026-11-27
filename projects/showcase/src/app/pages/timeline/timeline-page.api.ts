import { ApiRow } from '../../shared';

export const TIMELINE_API: ApiRow[] = [
  {
    kind: 'input',
    name: '[value]',
    type: 'unknown[] | null',
    description: 'The events, any objects; each is the `$implicit` of the templates.',
  },
  {
    kind: 'input',
    name: '[align]',
    type: "'left' | 'right' | 'alternate' | 'top' | 'bottom'",
    description:
      '`left` / `top` (default) put the content after the line, `right` / `bottom` before it, `alternate` switches per event. The names work in both layouts (a superset of PrimeNG).',
  },
  {
    kind: 'input',
    name: '[aria-label]',
    type: 'string',
    description: 'Accessible name of the event list.',
  },
  {
    kind: 'input',
    name: '[aria-labelledby]',
    type: 'string',
    description: 'Id of the element that names the event list.',
  },
  {
    kind: 'input',
    name: '[layout]',
    type: "'vertical' | 'horizontal'",
    description: 'Direction of the timeline, default `vertical`.',
  },
  {
    kind: 'template',
    name: 'fxTimelineContent',
    type: 'Slot',
    description:
      '`<ng-template fxTimelineContent let-event let-i="index">` is the content of an event.',
  },
  {
    kind: 'template',
    name: 'fxTimelineOpposite',
    type: 'Slot',
    description:
      'Content on the other side of the line, e.g. a date; with it the line stays centered.',
  },
  {
    kind: 'template',
    name: 'fxTimelineMarker',
    type: 'Slot',
    description: 'Replaces the default dot; decorative (`aria-hidden`).',
  },
  {
    kind: 'css',
    name: '--fx-timeline-line',
    type: 'CSS variable',
    description: 'Color of the connector lines, default `--fx-border-strong`.',
  },
  {
    kind: 'css',
    name: '--fx-timeline-marker-size',
    type: 'CSS variable',
    description: 'Size of the default dot, default `0.875rem`.',
  },
];
