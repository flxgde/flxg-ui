import { Signal, computed, inject, signal } from '@angular/core';
import { ScPageTab, ScPageTabId } from './page-tab';

/**
 * A titled block on a docs page. Implementations provide themselves under this token so
 * `ScPage` can collect them for the table of contents.
 */
export abstract class ScSection {
  abstract readonly id: Signal<string>;
  abstract readonly title: Signal<string>;
  /** Anchors inside the section, listed below it in the table of contents. */
  readonly subsections: Signal<readonly { id: string; title: string }[]> = signal([]);
  /** Page tab the section belongs to. */
  abstract readonly tabId: ScPageTabId;

  protected readonly pageTab = inject(ScPageTab, { optional: true });
  /** `true` while another page tab is active. */
  readonly inactive = computed(() => !!this.pageTab && this.pageTab.tab() !== this.tabId);
}

/** URL-safe anchor id from a title ("Sizes & Fluid" → "sizes-fluid"). */
export function slugify(text: string): string {
  return text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '') // strip diacritics
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}
