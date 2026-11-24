/** One entry of the generated docs search index (scripts/build-search-index.mjs). */
export interface SearchEntry {
  id: string;
  kind: 'page' | 'section' | 'api';
  label: string;
  description: string;
  path: string;
  fragment: string;
  keywords: string[];
}
