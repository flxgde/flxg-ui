import { ApiRow } from '../../shared';

export const TOOLTIP_API: ApiRow[] = [
  {
    kind: 'input',
    name: 'fxTooltip',
    type: 'string | null',
    description: 'Text. Empty = no tooltip.',
  },
  {
    kind: 'input',
    name: 'tooltipPosition',
    type: 'FxPlacement',
    default: "'top'",
    description: 'Preferred side; flips to the opposite side when space runs out.',
  },
  {
    kind: 'input',
    name: 'tooltipShowDelay',
    type: 'number (ms)',
    default: '300',
    description: 'Delay on hover (keyboard focus shows immediately).',
  },
  {
    kind: 'input',
    name: 'tooltipDisabled',
    type: 'boolean',
    default: 'false',
    description: 'Suppresses the tooltip.',
  },
  {
    kind: 'css',
    name: '--fx-tooltip-bg / -fg / -max-width',
    type: 'CSS',
    default: 'var(--fx-fg) / var(--fx-bg) / 16rem',
    description: 'Appearance.',
  },
];
