import { Injectable } from '@angular/core';
import type { HighlighterCore } from 'shiki/core';
import { ScLang } from './code';

/** Shiki grammar per language – Angular-aware for templates and components. */
const GRAMMAR: Record<ScLang, string> = {
  html: 'angular-html',
  ts: 'angular-ts',
  css: 'css',
  bash: 'shellscript',
};

/**
 * Syntax highlighting with Shiki. Loaded lazily on first use (fine-grained bundle: only the
 * grammars and themes below, JavaScript regex engine instead of WASM).
 */
@Injectable({ providedIn: 'root' })
export class ScHighlighter {
  private highlighter?: Promise<HighlighterCore>;

  async highlight(code: string, lang: ScLang): Promise<string> {
    this.highlighter ??= createHighlighter();
    const highlighter = await this.highlighter;
    return highlighter.codeToHtml(code, {
      lang: GRAMMAR[lang],
      themes: { light: 'github-light', dark: 'github-dark' },
      defaultColor: 'light',
    });
  }
}

async function createHighlighter(): Promise<HighlighterCore> {
  const [{ createHighlighterCore }, { createJavaScriptRegexEngine }] = await Promise.all([
    import('shiki/core'),
    import('shiki/engine/javascript'),
  ]);
  return createHighlighterCore({
    engine: createJavaScriptRegexEngine(),
    themes: [import('@shikijs/themes/github-light'), import('@shikijs/themes/github-dark')],
    langs: [
      import('@shikijs/langs/angular-html'),
      import('@shikijs/langs/angular-ts'),
      import('@shikijs/langs/css'),
      import('@shikijs/langs/shellscript'),
    ],
  });
}
