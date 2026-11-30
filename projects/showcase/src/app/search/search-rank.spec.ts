import { SearchEntry } from './search-entry';
import { rankSearch } from './search-rank';

const entry = (kind: SearchEntry['kind'], label: string, keywords: string[] = []): SearchEntry => ({
  id: label,
  kind,
  label,
  description: '',
  path: '/x',
  fragment: '',
  keywords,
});

describe('rankSearch', () => {
  it('ranks page titles above API members that only match a keyword', () => {
    const index = [
      entry('api', 'Button > disabled', ['tabindex']),
      entry('section', 'Button › Sizes', ['tabbed']),
      entry('page', 'Table'),
      entry('page', 'Tabs'),
      entry('api', 'Tabs > value'),
    ];
    expect(rankSearch(index, 'tab').map((e) => e.label)).toEqual([
      'Table',
      'Tabs',
      'Tabs > value',
      'Button › Sizes',
      'Button > disabled',
    ]);
    expect(rankSearch(index, '  ')).toEqual(index); // empty query: index order, like before the ranking
  });
});
