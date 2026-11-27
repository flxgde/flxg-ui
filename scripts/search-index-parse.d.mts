export function slugify(text: string): string;
export interface NavItem {
  path: string;
  label: string;
  group: string;
}
export interface ParsedSection {
  kind: 'demo' | 'api';
  title: string;
  id: string;
  rows?: string;
}
export type ApiKind = 'input' | 'output' | 'method' | 'property' | 'template' | 'css';
export interface ParsedRow {
  kind: ApiKind;
  name: string;
  type: string;
  default?: string;
  description: string;
}
export interface MigrationRow {
  prime: string[];
  fx: string;
  tokens: string[];
  cells: [string, string, string];
}
export interface PageHeader {
  title: string;
  importPath?: string;
  symbols?: string;
  intro: string;
}
export interface ParsedBlock {
  kind: 'demo' | 'api';
  title: string;
  description?: string;
  example?: string;
  codeOnly: boolean;
  code?: string;
  rows?: string;
}
export function parseNav(source: string): NavItem[];
export function parseSections(html: string): ParsedSection[];
export function parseApiFields(source: string): Record<string, string>;
export function parseApiRows(
  source: string,
  known?: Record<string, ParsedRow[]>,
): Record<string, ParsedRow[]>;
export function parseApiRowsOf(
  sources: string[],
  known?: Record<string, ParsedRow[]>,
): Record<string, ParsedRow[]>;
export function nameTerms(name: string): string[];
export function parseMigration(markdown: string): MigrationRow[];
export function migrationRowsFor(
  item: NavItem,
  nav: NavItem[],
  migration: MigrationRow[],
  symbols: Record<string, string[]>,
): MigrationRow[];
export function plainText(html: string): string;
export function importGroups(header: PageHeader): { path: string; symbols: string[] }[];
export function parsePageHeader(html: string): PageHeader;
export function parseBlocks(html: string): ParsedBlock[];

export const API_KINDS: readonly { kind: ApiKind; title: string }[];
export function groupApiRows(
  rows: readonly ParsedRow[],
): { kind: ApiKind; title: string; rows: ParsedRow[] }[];
