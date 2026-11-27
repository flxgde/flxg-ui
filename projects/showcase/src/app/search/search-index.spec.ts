import { slugify } from '../shared/section';
import {
  parseApiFields,
  parseApiRows,
  parseSections,
  slugify as indexSlugify,
} from '../../../../../scripts/search-index-parse.mjs';

describe('search index parser', () => {
  it('finds sections with the id ScDemo uses and API rows including spreads', () => {
    const sections = parseSections(`
      <sc-demo title="Sizes &amp; Fluid" [code]="code.sizes"><b>x</b></sc-demo>
      <sc-api title="FxFoo" [rows]="fooApi" />
      <sc-api [rows]="api" />`);
    expect(sections.map((s) => s.title)).toEqual(['Sizes & Fluid', 'FxFoo', 'API']);
    expect(sections.map((s) => s.id)).toEqual(['sizes-fluid', 'fxfoo', 'api']);
    expect(sections[1].rows).toBe('fooApi');
    expect(indexSlugify('Éclair: 1. Über (x)')).toBe(slugify('Éclair: 1. Über (x)'));

    const base = parseApiRows(`export const BASE_API: ApiRow[] = [
  { kind: 'input', name: 'filter', type: 'boolean', description: 'Filter input.' },
];`);
    const rows = parseApiRows(
      `export const FOO_API: ApiRow[] = [
  {
    kind: 'input',
    name: '[(value)]',
    type: 'unknown',
    description: 'The "selected" value, \`null\` if none.',
  },
  ...BASE_API,
];
export class Page { fooApi = FOO_API; }`,
      base,
    );
    expect(rows['FOO_API']).toEqual([
      {
        kind: 'input',
        name: '[(value)]',
        type: 'unknown',
        description: 'The "selected" value, `null` if none.',
      },
      { kind: 'input', name: 'filter', type: 'boolean', description: 'Filter input.' },
    ]);
    expect(parseApiFields('protected readonly fooApi = FOO_API;')).toEqual({ fooApi: 'FOO_API' });
  });
});
