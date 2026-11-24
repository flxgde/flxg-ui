/** Languages a demo can show; the order is the tab order. */
export const SC_LANGS = ['html', 'ts', 'css', 'bash'] as const;
export type ScLang = (typeof SC_LANGS)[number];

/** Source code of a demo, split by language: `{ html: '…', ts: '…' }`. */
export type ScCode = Partial<Record<ScLang, string>>;

export const SC_LANG_LABELS: Record<ScLang, string> = {
  html: 'HTML',
  ts: 'TS',
  css: 'CSS',
  bash: 'Shell',
};
