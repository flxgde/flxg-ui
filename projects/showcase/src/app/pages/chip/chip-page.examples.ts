import { ApiRow, ScCode } from '../../shared';

export const CHIP_CODE = {
  basic: {
    html: `<fx-chip label="Angular" />
<fx-chip><svg>…</svg>With icon</fx-chip>`,
  },
  removable: {
    html: `@for (tag of tags(); track tag) {
  <fx-chip [label]="tag" removable (removed)="remove(tag)" />
}`,
    ts: `protected readonly tags = signal(['Angular', 'Signals', 'CDK']);

protected remove(tag: string): void {
  this.tags.update((tags) => tags.filter((t) => t !== tag));
}`,
  },
} satisfies Record<string, ScCode>;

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
