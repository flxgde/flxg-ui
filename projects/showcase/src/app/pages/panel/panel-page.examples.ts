import { ApiRow, ScCode } from '../../shared';

export const PANEL_CODE = {
  toggle: { html: `<fx-panel header="Filter" toggleable [(collapsed)]="collapsed">…</fx-panel>` },
  custom: {
    html: `<fx-panel>
  <span fxPanelHeader>Users</span>
  <div fxPanelActions><button fxButton size="sm" variant="text">…</button></div>
  …
</fx-panel>`,
  },
} satisfies Record<string, ScCode>;

export const PANEL_API: ApiRow[] = [
  { name: 'header', type: 'string', description: 'Title.' },
  { name: 'toggleable', type: 'boolean', default: 'false', description: 'Collapsible.' },
  { name: '[(collapsed)]', type: 'boolean', default: 'false', description: 'State.' },
  {
    name: '[fxPanelHeader] / [fxPanelActions]',
    type: 'Slot',
    description: 'Custom title / buttons on the right.',
  },
  { name: '--fx-panel-radius / -header-bg / -padding', type: 'CSS', description: 'Appearance.' },
];
