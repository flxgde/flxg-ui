import { ApiRow, ScCode } from '../../shared';

export const BREADCRUMB_CODE = {
  basic: {
    html: `<fx-breadcrumb [home]="home" [model]="model" />`,
    ts: `import { FxBreadcrumb, FxBreadcrumbItem } from '@flxg/ui/breadcrumb';

protected readonly home: FxBreadcrumbItem = { label: 'Home', routerLink: '/getting-started' };
protected readonly model: FxBreadcrumbItem[] = [
  { label: 'Components', routerLink: '/button' },
  { label: 'Breadcrumb' },
];`,
  },
  items: {
    html: `<fx-breadcrumb [model]="model" />`,
    ts: `protected readonly clicked = signal('nothing yet');
protected readonly model: FxBreadcrumbItem[] = [
  { label: 'Orders', command: () => this.clicked.set('Orders') },
  { label: 'Docs', url: 'https://angular.dev', target: '_blank' },
  { label: 'Archive', disabled: true },
  { label: 'Order 42' },
];`,
  },
} satisfies Record<string, ScCode>;

export const BREADCRUMB_API: ApiRow[] = [
  {
    name: 'model',
    type: 'FxBreadcrumbItem[]',
    description:
      '`{ label?, icon?, ariaLabel?, routerLink?, url?, target?, disabled?, command? }`. `command` renders a button, `routerLink` a router link, `url` a plain link. The last item is the current page.',
  },
  {
    name: 'home',
    type: 'FxBreadcrumbItem',
    description:
      'Optional first item. For icon-only items set `ariaLabel` as accessible name (replaces `homeAriaLabel`).',
  },
  {
    name: '--fx-breadcrumb-separator-color',
    type: 'CSS variable',
    description: 'Color of the chevron between items.',
  },
];
