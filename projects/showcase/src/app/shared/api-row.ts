/** Group of an API row; the page shows the groups in the order of `API_KINDS`. */
export type ApiKind = 'input' | 'output' | 'method' | 'property' | 'template' | 'css';

export interface ApiRow {
  kind: ApiKind;
  name: string;
  type: string;
  default?: string;
  description: string;
}
