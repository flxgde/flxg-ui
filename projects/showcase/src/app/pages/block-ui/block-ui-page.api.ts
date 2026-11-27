import { ApiRow } from '../../shared';

export const BLOCK_UI_API: ApiRow[] = [
  {
    kind: 'input',
    name: 'blocked',
    type: 'boolean',
    default: 'false',
    description: 'Shows the mask. The content becomes `inert` and `aria-busy`.',
  },
  {
    kind: 'input',
    name: 'fullScreen',
    type: 'boolean',
    default: 'false',
    description:
      'Covers the whole page with an overlay. Keyboard focus behind the mask is not trapped.',
  },
  {
    kind: 'template',
    name: '[fxBlockUiContent]',
    type: 'Slot',
    description: 'Replaces the spinner in the mask.',
  },
  {
    kind: 'css',
    name: '--fx-block-ui-bg',
    type: 'CSS',
    default: 'translucent var(--fx-bg)',
    description: 'Mask color.',
  },
];
