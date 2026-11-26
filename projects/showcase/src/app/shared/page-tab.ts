import { Injectable, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';

/** Page-level tab: demos live under "Examples", API tables under "API". */
export type ScPageTabId = 'examples' | 'api';

/** Provided by `ScPage`: the active page tab (`?tab=api`), shared with the page's sections. */
@Injectable()
export class ScPageTab {
  private readonly requested = toSignal(
    inject(ActivatedRoute).queryParamMap.pipe(map((params) => params.get('tab'))),
    { initialValue: null },
  );
  /** Number of API sections on the page; `ScApi` registers itself. */
  readonly apiCount = signal(0);
  readonly hasApi = computed(() => this.apiCount() > 0);
  /** The requested tab, or "examples" when the page has no API. */
  readonly tab = computed<ScPageTabId>(() =>
    this.hasApi() && this.requested() === 'api' ? 'api' : 'examples',
  );
}
