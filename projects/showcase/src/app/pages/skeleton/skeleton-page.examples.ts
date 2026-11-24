import { ApiRow, ScCode } from '../../shared';

export const SKELETON_CODE = {
  basic: {
    html: `<fx-skeleton />
<fx-skeleton width="60%" />
<fx-skeleton shape="circle" size="3rem" />
<fx-skeleton width="8rem" height="2rem" borderRadius="9999px" />`,
  },
  card: {
    html: `@if (loading()) {
  <div class="flex gap-3">
    <fx-skeleton shape="circle" size="3rem" />
    <div class="flex flex-1 flex-col gap-2">
      <fx-skeleton width="40%" />
      <fx-skeleton />
      <fx-skeleton width="80%" />
    </div>
  </div>
} @else {
  …
}`,
  },
  rows: {
    html: `@for (row of [1, 2, 3, 4]; track row) {
  <fx-skeleton height="1.25rem" />
}`,
  },
} satisfies Record<string, ScCode>;

export const SKELETON_API: ApiRow[] = [
  {
    name: 'width / height',
    type: 'string',
    default: "'100%' / '1rem'",
    description: 'CSS lengths.',
  },
  { name: 'size', type: 'string', description: 'Width and height at once (wins over both).' },
  {
    name: 'shape',
    type: "'rectangle' | 'circle'",
    default: "'rectangle'",
    description: 'Shape.',
  },
  {
    name: 'animation',
    type: "'pulse' | 'none'",
    default: "'pulse'",
    description: 'Pulses unless the user prefers reduced motion.',
  },
  { name: 'borderRadius', type: 'string', description: 'CSS border radius.' },
  { name: '--fx-skeleton-bg / -radius', type: 'CSS', description: 'Appearance.' },
];
