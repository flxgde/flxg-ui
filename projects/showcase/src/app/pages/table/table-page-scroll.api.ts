import { ApiRow } from '../../shared';

/** Scroll height and virtual scroll rows of the table API. */
export const TABLE_SCROLL_API: ApiRow[] = [
  {
    kind: 'input',
    name: 'scrollHeight',
    type: 'string',
    description:
      'CSS length such as `400px` or `60vh`. The body scrolls inside this height and the header stays sticky (config and template mode). Replaces PrimeNG `scrollable` + `scrollHeight`.',
  },
  {
    kind: 'input',
    name: 'virtualScroll',
    type: 'boolean',
    default: 'false',
    description:
      'Renders only the visible rows (native CDK table virtual scrolling in a `cdk-virtual-scroll-viewport`). Needs `scrollHeight` (dev-mode warning without it) and fixed-height rows; config mode only; row expansion is ignored; columns use a fixed layout (set `width`). Works per page with paging and lazy mode.',
  },
  {
    kind: 'input',
    name: 'virtualScrollItemSize',
    type: 'number',
    default: '42',
    description:
      'Row height in px for `virtualScroll`: 42 fits a one-line default row. Set it when your cells make rows taller or shorter.',
  },
];
