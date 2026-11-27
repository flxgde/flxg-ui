import { ApiRow } from '../../shared';

export const SLIDER_API: ApiRow[] = [
  {
    kind: 'input',
    name: '[(value)]',
    type: 'number | [number, number]',
    default: '0',
    description: 'Value, a `[from, to]` tuple with `range`. Alternatively ngModel / formControl.',
  },
  { kind: 'input', name: '[min]', type: 'number', default: '0', description: 'Lower bound.' },
  { kind: 'input', name: '[max]', type: 'number', default: '100', description: 'Upper bound.' },
  {
    kind: 'input',
    name: '[step]',
    type: 'number',
    default: '1',
    description: 'Increment; values snap to `min + n * step`.',
  },
  {
    kind: 'input',
    name: '[range]',
    type: 'boolean',
    default: 'false',
    description: 'Two thumbs that cannot cross.',
  },
  {
    kind: 'input',
    name: '[orientation]',
    type: "'horizontal' | 'vertical'",
    default: "'horizontal'",
    description: 'Vertical sliders grow upwards and use `--fx-slider-length` as height.',
  },
  {
    kind: 'input',
    name: 'disabled / invalid / required',
    type: 'boolean',
    default: 'false',
    description:
      'Error styling is shown once the control is touched; `required` is validation only (no `aria-required` on sliders).',
  },
  {
    kind: 'input',
    name: 'aria-label / aria-labelledby',
    type: 'string',
    description: 'Set on the thumbs; with `range` the thumbs append "Minimum" / "Maximum".',
  },
  {
    kind: 'output',
    name: '(slideEnded)',
    type: 'number | [number, number]',
    description: 'Emits the value when a pointer interaction ends or a key changed it.',
  },
  {
    kind: 'css',
    name: '--fx-slider-length',
    type: 'CSS',
    default: '10rem',
    description: 'Height of a vertical slider.',
  },
  {
    kind: 'css',
    name: '--fx-slider-track-size / -thumb-size',
    type: 'CSS',
    default: '0.375rem / 1rem',
    description: 'Track thickness and thumb diameter.',
  },
];
