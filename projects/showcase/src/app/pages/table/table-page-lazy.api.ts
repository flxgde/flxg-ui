import { ApiRow } from '../../shared';

/** Loading, lazy mode and state storage rows of the table API. */
export const TABLE_LAZY_API: ApiRow[] = [
  {
    kind: 'input',
    name: 'loading',
    type: 'boolean',
    default: 'false',
    description:
      'Skeleton rows while there are no rows yet, otherwise dimmed rows. Sets `aria-busy`.',
  },
  {
    kind: 'input',
    name: 'loadingRows',
    type: 'number',
    default: '5',
    description: 'Number of skeleton rows.',
  },
  {
    kind: 'input',
    name: 'lazy',
    type: 'boolean',
    default: 'false',
    description:
      'Lazy mode: `value` is the current page, loaded by you on `lazyLoad`. The table does not filter, sort or page it; sort icons, filters, the filter panel and the paginator still work from the state. The header checkbox of a selection column acts on the current page.',
  },
  {
    kind: 'input',
    name: 'totalRecords',
    type: 'number',
    default: 'value().length',
    description: 'Total number of records in lazy mode; drives the paginator and the report.',
  },
  {
    kind: 'output',
    name: 'lazyLoad',
    type: 'output<FxTableLazyLoadEvent>',
    description:
      'Lazy mode: emitted once on init and on every sort, filter, global filter or page change. The state with `first` always set and `rows` (page size or `undefined`). Not debounced.',
  },
  {
    kind: 'input',
    name: 'stateStorage',
    type: "'session' | 'local'",
    description:
      'Keeps `state` (not selection or expanded rows) in `sessionStorage` / `localStorage` under `stateKey` and restores it on init; a stored state wins over a `[state]` binding. `Date` filter values come back as ISO strings.',
  },
  {
    kind: 'input',
    name: 'stateKey',
    type: 'string',
    description:
      'Storage key; required with `stateStorage` (dev-mode warning and no storage without it).',
  },
];
