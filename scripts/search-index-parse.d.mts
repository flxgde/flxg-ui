export function slugify(text: string): string;
export interface NavItem { path: string; label: string; group: string }
export interface ParsedSection { kind: 'demo' | 'api'; title: string; id: string; rows?: string }
export interface ParsedRow { name: string; description: string }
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
