import { ApiRow } from '../../shared';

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
