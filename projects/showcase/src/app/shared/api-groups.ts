import { ApiKind, ApiRow } from './api-row';

/** API groups in display order. */
export const API_KINDS: readonly { kind: ApiKind; title: string }[] = [
  { kind: 'input', title: 'Inputs' },
  { kind: 'output', title: 'Outputs' },
  { kind: 'method', title: 'Methods' },
  { kind: 'property', title: 'Properties' },
  { kind: 'template', title: 'Templates' },
  { kind: 'css', title: 'CSS variables' },
];

export interface ApiGroup {
  kind: ApiKind;
  title: string;
  rows: ApiRow[];
}

/** Rows by group in display order; empty groups are left out. */
export function groupApiRows(rows: readonly ApiRow[]): ApiGroup[] {
  return API_KINDS.map(({ kind, title }) => ({
    kind,
    title,
    rows: rows.filter((row) => row.kind === kind),
  })).filter((group) => group.rows.length);
}
