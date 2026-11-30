import { SearchEntry } from './search-entry';

const KIND_ORDER: Record<SearchEntry['kind'], number> = { page: 0, section: 1, api: 2 };

/** Match quality of the label: 0 exact, 1 prefix, 2 word start, 3 contains, 4 only description/keywords. */
function labelQuality(label: string, words: string[]): number {
  const text = label.toLowerCase();
  const phrase = words.join(' ');
  if (text === phrase) return 0;
  if (text.startsWith(phrase)) return 1;
  if (
    words.every((w) =>
      new RegExp(`(^|[^a-z0-9])${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(text),
    )
  )
    return 2;
  return words.every((w) => text.includes(w)) ? 3 : 4;
}

/**
 * Filters the index by all query words (label, description, keywords) and ranks the hits: a better label match
 * first, then pages before sections before API members, then index order. An empty query returns the whole index
 * in order (the palette shows its first entries). Pure so it can be tested.
 */
export function rankSearch(entries: readonly SearchEntry[], query: string): SearchEntry[] {
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [...entries]; // empty query: the index in its own order (pages first)
  const ranked: { entry: SearchEntry; quality: number; index: number }[] = [];
  entries.forEach((entry, index) => {
    const text = [entry.label, entry.description, ...entry.keywords].join(' ').toLowerCase();
    if (!words.every((w) => text.includes(w))) return;
    ranked.push({ entry, quality: labelQuality(entry.label, words), index });
  });
  ranked.sort(
    (a, b) =>
      a.quality - b.quality ||
      KIND_ORDER[a.entry.kind] - KIND_ORDER[b.entry.kind] ||
      a.index - b.index,
  );
  return ranked.map((r) => r.entry);
}
