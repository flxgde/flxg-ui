import { ApiRow, ScCode } from '../../shared';

export const TABS_CODE = {
  basic: {
    html: `<fx-tabs value="profile">
  <fx-tablist>
    <fx-tab value="profile">Profile</fx-tab>
    <fx-tab value="security">Security</fx-tab>
  </fx-tablist>
  <fx-tabpanels>
    <fx-tabpanel value="profile">Name, avatar and bio.</fx-tabpanel>
    <fx-tabpanel value="security">Password and sessions.</fx-tabpanel>
  </fx-tabpanels>
</fx-tabs>`,
    ts: `imports: [FxTabs, FxTablist, FxTab, FxTabpanels, FxTabpanel],`,
  },
  disabled: {
    html: `<fx-tab value="b" disabled>Disabled</fx-tab>`,
  },
  lazy: {
    html: `<fx-tabpanel value="second">
  <ng-template fxTabContent>
    <app-heavy-report />
  </ng-template>
</fx-tabpanel>`,
    ts: `imports: [FxTabContent, …],`,
  },
  scrollable: {
    html: `<fx-tabs value="Tab 1">
  <fx-tablist>
    @for (t of tabs; track t) {
      <fx-tab [value]="t">{{ t }}</fx-tab>
    }
  </fx-tablist>
  …
</fx-tabs>`,
  },
  nested: {
    html: `<fx-tabs value="outer-1">
  <fx-tablist>…</fx-tablist>
  <fx-tabpanels>
    <fx-tabpanel value="outer-1">
      <fx-tabs value="inner-1">…</fx-tabs>
    </fx-tabpanel>
  </fx-tabpanels>
</fx-tabs>`,
  },
  controlled: {
    html: `<button fxButton (click)="tab.set('security')">Show security</button>

<fx-tabs [(value)]="tab" selectOnFocus>
  …
</fx-tabs>`,
    ts: `tab = signal<string | number | undefined>('profile');`,
  },
} satisfies Record<string, ScCode>;

export const TABS_API: ApiRow[] = [
  {
    name: '[(value)]',
    type: 'string | number | undefined',
    description:
      'Value of the active tab, two-way. Required: without a matching value no panel is shown.',
  },
  {
    name: 'selectOnFocus',
    type: 'boolean',
    default: 'false',
    description:
      'Arrow keys select the focused tab. By default Enter / Space select (manual activation).',
  },
  {
    name: 'scrollable',
    type: 'boolean',
    description:
      'No effect, kept for migration: the tab bar always scrolls horizontally when it overflows.',
  },
  {
    name: 'fx-tab [value]',
    type: 'string | number',
    description: 'Required. Links the tab to the panel with the same value.',
  },
  {
    name: 'fx-tab [disabled]',
    type: 'boolean',
    default: 'false',
    description: 'Cannot be selected and is skipped by the arrow keys.',
  },
  {
    name: 'fx-tabpanel [value]',
    type: 'string | number',
    description: 'Required. The panel is hidden (not destroyed) while its tab is not active.',
  },
  {
    name: '<ng-template fxTabContent>',
    type: 'Slot',
    description:
      'Inside a panel: content is created when the panel is first active and kept afterwards.',
  },
  {
    name: '--fx-tabs-gap',
    type: 'CSS',
    default: '0',
    description: 'Gap between the tabs.',
  },
  {
    name: '--fx-tab-padding',
    type: 'CSS',
    default: '1rem',
    description: 'Horizontal padding of a tab.',
  },
];
