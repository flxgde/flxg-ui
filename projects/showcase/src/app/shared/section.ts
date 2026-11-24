import { Signal } from '@angular/core';

/**
 * A titled block on a docs page. Implementations provide themselves under this token so
 * `ScPage` can collect them for the table of contents.
 */
export abstract class ScSection {
  abstract readonly id: Signal<string>;
  abstract readonly title: Signal<string>;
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
