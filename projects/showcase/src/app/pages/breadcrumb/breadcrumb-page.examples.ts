import { ApiRow, ScCode } from '../../shared';

export const BREADCRUMB_CODE = {
  basic: {
    html: `<fx-breadcrumb [home]="home" [model]="model" />`,
    ts: `import { FxBreadcrumb, FxBreadcrumbItem } from '@flxg/ui/breadcrumb';

protected readonly home: FxBreadcrumbItem = { label: 'Home', routerLink: '/' };
protected readonly model: FxBreadcrumbItem[] = [
  { label: 'Components', routerLink: '/button' },
  { label: 'Breadcrumb' },
];`,
  },
  items: {
    html: `<fx-breadcrumb [model]="model" />`,
    ts: `protected readonly model: FxBreadcrumbItem[] = [
  { label: 'Orders', command: () => this.open('Orders') },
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
      '`{ label?, icon?, ariaLabel?, routerLink?, url?, target?, disabled?, command? }`. `command` renders a button, `routerLink` / `url` a link. The last item is the current page.',
  },
  {
    name: 'home',
    type: 'FxBreadcrumbItem',
    description: 'Optional first item. For icon-only items set `ariaLabel` as accessible name.',
  },
  {
    name: '--fx-breadcrumb-separator-color',
    type: 'CSS variable',
    description: 'Color of the chevron between items.',
  },
];
