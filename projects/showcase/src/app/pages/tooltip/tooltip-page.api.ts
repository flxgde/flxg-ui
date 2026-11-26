import { ApiRow } from '../../shared';

export const TOOLTIP_API: ApiRow[] = [
  { name: 'fxTooltip', type: 'string | null', description: 'Text. Empty = no tooltip.' },
  {
    name: 'tooltipPosition',
    type: 'FxPlacement',
    default: "'top'",
    description: 'Preferred side; flips to the opposite side when space runs out.',
  },
  {
    name: 'tooltipShowDelay',
    type: 'number (ms)',
    default: '300',
    description: 'Delay on hover (keyboard focus shows immediately).',
  },
  {
    name: 'tooltipDisabled',
    type: 'boolean',
    default: 'false',
    description: 'Suppresses the tooltip.',
  },
  {
    name: '--fx-tooltip-bg / -fg / -max-width',
    type: 'CSS',
    default: 'var(--fx-fg) / var(--fx-bg) / 16rem',
    description: 'Appearance.',
  },
];
