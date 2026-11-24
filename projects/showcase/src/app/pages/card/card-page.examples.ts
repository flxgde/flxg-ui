import { ApiRow, ScCode } from '../../shared';

export const CARD_CODE = {
  basic: {
    html: `<fx-card header="Profile" subheader="Personal details">
  …
  <div fxCardFooter><button fxButton>Save</button></div>
</fx-card>

<fx-card>
  <div fxCardHeader>Custom header</div>
  …
</fx-card>`,
  },
} satisfies Record<string, ScCode>;

export const CARD_API: ApiRow[] = [
  { name: 'header / subheader', type: 'string', description: 'Default header.' },
  { name: '[fxCardHeader]', type: 'Slot', description: 'Replaces the default header.' },
  { name: '[fxCardFooter]', type: 'Slot', description: 'Footer (flex, gap).' },
  {
    name: '--fx-card-radius / -padding / -bg',
    type: 'CSS',
    description: 'Radius, padding, background.',
  },
];
