import { ApiRow } from '../../shared';

export const CHIP_API: ApiRow[] = [
  {
    kind: 'input',
    name: 'label',
    type: 'string',
    description: 'Text (alternatively projected content).',
  },
  {
    kind: 'input',
    name: 'image',
    type: 'string',
    description: 'Small round picture in front of the label.',
  },
  {
    kind: 'input',
    name: 'removable',
    type: 'boolean',
    default: 'false',
    description: 'Remove button (mouse only, the chip is no tab stop).',
  },
  {
    kind: 'output',
    name: '(removed)',
    type: 'void',
    description:
      'Click on the × button. The chip does not hide itself – remove the item from your data.',
  },
  {
    kind: 'css',
    name: '--fx-chip-radius',
    type: 'CSS',
    default: '1rem',
    description: 'Corner radius.',
  },
];
