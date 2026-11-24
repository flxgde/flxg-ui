import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ApiRow } from './api-row';
import { ScSection, slugify } from './section';

/** API reference table. Appears in the page's table of contents. */
@Component({
  selector: 'sc-api',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: ScSection, useExisting: ScApi }],
  host: { class: 'block scroll-mt-6', '[id]': 'id()' },
  templateUrl: './api-table.html',
})
export class ScApi extends ScSection {
  readonly title = input('API');
  readonly rows = input.required<ApiRow[]>();

  readonly id = computed(() => slugify(this.title()));
}
