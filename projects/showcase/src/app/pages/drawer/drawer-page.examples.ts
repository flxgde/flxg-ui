import { ApiRow, ScCode } from '../../shared';

export const DRAWER_CODE = {
  basic: {
    html: `<button fxButton (click)="open.set(true)">Open</button>

<fx-drawer [(visible)]="open" header="Settings" position="right">
  <p>Drawer content</p>
</fx-drawer>`,
    ts: `imports: [FxDrawer, FxButton],
open = signal(false);`,
  },
  positions: {
    html: `<fx-drawer [(visible)]="open" [position]="position()" header="{{ position() }}">
  …
</fx-drawer>`,
    ts: `position = signal<FxDrawerPosition>('left'); // 'left' | 'right' | 'top' | 'bottom' | 'full'`,
  },
  form: {
    html: `<fx-drawer [(visible)]="open" header="New contact" position="right" size="26rem">
  <form class="flex flex-col gap-4">
    <label>Name <input fxInput fluid /></label>
    <label>Email <input fxInput fluid type="email" /></label>
    <fx-select [options]="groups" placeholder="Group" />
  </form>
  <div fxDrawerFooter>
    <button fxButton variant="text" (click)="open.set(false)">Cancel</button>
    <button fxButton (click)="open.set(false)">Save</button>
  </div>
</fx-drawer>`,
  },
  nonModal: {
    html: `<fx-drawer [(visible)]="open" [modal]="false" header="Inspector" position="right">…</fx-drawer>`,
  },
} satisfies Record<string, ScCode>;

export const DRAWER_API: ApiRow[] = [
  {
    name: '[(visible)]',
    type: 'boolean',
    default: 'false',
    description: 'Open state, two-way. Escape, backdrop and × set it to false.',
  },
  { name: 'header', type: 'string', description: 'Title, becomes the accessible name.' },
  {
    name: 'position',
    type: "'left' | 'right' | 'top' | 'bottom' | 'full'",
    default: "'left'",
    description: 'Edge it slides in from; left / right follow the text direction.',
  },
  {
    name: 'size',
    type: 'string',
    default: "'20rem'",
    description: 'Width (left / right) or height (top / bottom).',
  },
  {
    name: 'modal',
    type: 'boolean',
    default: 'true',
    description:
      'false: no backdrop, the page stays visible. Focus is still trapped (unlike PrimeNG).',
  },
  {
    name: 'dismissible',
    type: 'boolean',
    default: 'true',
    description: 'A backdrop click closes the drawer.',
  },
  {
    name: 'closeOnEscape',
    type: 'boolean',
    default: 'true',
    description: 'Escape closes the drawer.',
  },
  { name: 'showCloseIcon', type: 'boolean', default: 'true', description: 'Show the × button.' },
  { name: '(shown) / (hidden)', type: 'output', description: 'After the drawer opened / closed.' },
  { name: '[fxDrawerFooter]', type: 'Slot', description: 'Button bar, right-aligned.' },
  {
    name: '--fx-drawer-padding',
    type: 'CSS',
    default: '1.25rem',
    description: 'Padding of header, body and footer.',
  },
];
