import { ApiRow } from '../../shared';

export const BREADCRUMB_API: ApiRow[] = [
  {
    kind: 'input',
    name: 'model',
    type: 'FxBreadcrumbItem[]',
    description:
      '`{ label?, icon?, ariaLabel?, routerLink?, url?, target?, disabled?, command? }`. `command` renders a button, `routerLink` a router link, `url` a plain link. The last item is the current page.',
  },
  {
    kind: 'input',
    name: 'home',
    type: 'FxBreadcrumbItem',
    description:
      'Optional first item. For icon-only items set `ariaLabel` as accessible name (replaces `homeAriaLabel`).',
  },
  {
    kind: 'css',
    name: '--fx-breadcrumb-separator-color',
    type: 'CSS variable',
    description: 'Color of the chevron between items.',
  },
];
