import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  input,
} from '@angular/core';
import { groupApiRows } from './api-groups';
import { ApiRow } from './api-row';
import { apiBadge, splitApiText } from './api-text';
import { ScSection, slugify } from './section';

/** API reference table. Rows are grouped by `kind`; the groups appear in the page's table of contents. */
@Component({
  selector: 'sc-api',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: ScSection, useExisting: ScApi }],
  host: {
    class: 'block scroll-mt-6',
    '[id]': 'id()',
    '[style.display]': "inactive() ? 'none' : null",
  },
  templateUrl: './api-table.html',
})
export class ScApi extends ScSection {
  readonly tabId = 'api' as const;
  readonly title = input('API');
  readonly rows = input.required<ApiRow[]>();
  protected readonly badge = apiBadge;
  protected readonly parts = splitApiText;

  readonly id = computed(() => slugify(this.title()));
  protected readonly groups = computed(() =>
    groupApiRows(this.rows()).map((group) => ({ ...group, id: `${this.id()}-${group.kind}` })),
  );
  override readonly subsections = computed(() =>
    this.groups().map(({ id, title }) => ({ id, title })),
  );

  constructor() {
    super();
    // Tells the page it has an API, which enables the "Examples | API" tabs.
    this.pageTab?.apiCount.update((n) => n + 1);
    inject(DestroyRef).onDestroy(() => this.pageTab?.apiCount.update((n) => n - 1));
  }
}
