import { ApiRow, ScCode } from '../../shared';

export const MENU_CODE = {
  basic: {
    html: `<button fxButton [fxMenuTrigger]="actions">Actions</button>
<fx-menu #actions [items]="items" />`,
    ts: `items: FxMenuItem[] = [
  { label: 'Edit', icon: 'pi pi-pencil', command: () => this.edit() },
  { label: 'Share', command: () => this.share() },
];`,
  },
  full: {
    html: `<button fxButton iconOnly aria-label="More" [fxMenuTrigger]="more" menuPosition="bottom-end">⋯</button>
<fx-menu #more [items]="items" />`,
    ts: `items: FxMenuItem[] = [
  { label: 'Edit', command: () => this.edit() },
  { label: 'Export', disabled: true },
  { separator: true },
  { label: 'Delete', danger: true, command: () => this.remove() },
];`,
  },
} satisfies Record<string, ScCode>;

export const MENU_API: ApiRow[] = [
  {
    name: 'items',
    type: 'FxMenuItem[]',
    description: 'label, icon, command, disabled, separator, danger.',
  },
  {
    name: '[fxMenuTrigger]',
    type: 'FxMenu',
    description: 'On the trigger (click, Enter, Arrow Down).',
  },
  {
    name: 'menuPosition',
    type: 'FxPlacement',
    default: "'bottom-start'",
    description: 'Position relative to the trigger.',
  },
  { name: '--fx-menu-min-width', type: 'CSS', default: '11rem', description: 'Minimum width.' },
];
