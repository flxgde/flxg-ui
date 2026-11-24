import { ApiRow, ScCode } from '../../shared';

export const DIVIDER_CODE = {
  basic: {
    html: `<fx-divider />
<fx-divider type="dashed" />
<fx-divider type="dotted" />`,
  },
  content: {
    html: `<fx-divider>OR</fx-divider>
<fx-divider align="start">Start</fx-divider>
<fx-divider align="end" type="dashed">End</fx-divider>`,
  },
  vertical: {
    html: `<div class="flex">
  <span>Left</span>
  <fx-divider layout="vertical" />
  <span>Right</span>
</div>`,
  },
} satisfies Record<string, ScCode>;

export const DIVIDER_API: ApiRow[] = [
  {
    name: 'layout',
    type: "'horizontal' | 'vertical'",
    default: "'horizontal'",
    description: 'Orientation (`aria-orientation` follows).',
  },
  {
    name: 'type',
    type: "'solid' | 'dashed' | 'dotted'",
    default: "'solid'",
    description: 'Line style.',
  },
  {
    name: 'align',
    type: "'start' | 'center' | 'end'",
    default: "'center'",
    description: 'Where projected content sits on the line (start = left / top).',
  },
  {
    name: '--fx-divider-color',
    type: 'CSS',
    default: 'var(--fx-border)',
    description: 'Line color.',
  },
];
