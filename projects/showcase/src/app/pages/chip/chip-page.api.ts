import { ApiRow } from '../../shared';

export const CHIP_API: ApiRow[] = [
  { name: 'label', type: 'string', description: 'Text (alternatively projected content).' },
  { name: 'image', type: 'string', description: 'Small round picture in front of the label.' },
  {
    name: 'removable',
    type: 'boolean',
    default: 'false',
    description: 'Remove button (mouse only, the chip is no tab stop).',
  },
  {
    name: '(removed)',
    type: 'void',
    description:
      'Click on the × button. The chip does not hide itself – remove the item from your data.',
  },
  { name: '--fx-chip-radius', type: 'CSS', default: '1rem', description: 'Corner radius.' },
];
